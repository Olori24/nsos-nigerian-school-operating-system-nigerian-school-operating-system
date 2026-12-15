// Gated, idempotent staging database setup: committed Drizzle migrations
// plus an optional clearly-synthetic seed tenant.
//
// Nothing here runs unless explicitly enabled by environment flag:
//   NSOS_RUN_MIGRATIONS=1  apply drizzle/*.sql in filename order
//   NSOS_SEED_STAGING=1    upsert the synthetic staging school/owner/website
// Both are intended for the isolated Enzonic staging deployment only. They
// never run on Vercel/production unless an operator sets the flags there,
// and local tests never trigger them (startup wiring lives in index.ts).
//
// Migration tracking:
//   __nsos_migrations(filename PK, sha256, applied_at)
//   __nsos_migration_statements(filename, statement_index, sha256, applied_at)
// MySQL DDL commits implicitly, so a file can be half-applied if the process
// dies mid-file. Recording each statement after it succeeds lets a re-run
// resume exactly where it stopped instead of failing on "table exists".
// A hash mismatch for an already-recorded file or statement fails loudly
// before anything new is applied.

import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createConnection, type Connection } from "mysql2/promise";
import { databaseConnectionOptions } from "../db/connectionOptions";

export type MigrationFile = {
  filename: string;
  sha256: string;
  statements: string[];
};

export type MigrationPlanItem = {
  file: MigrationFile;
  /** Indexes into file.statements that still need to run. */
  pendingStatementIndexes: number[];
  alreadyApplied: boolean;
};

export function sha256Hex(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

/** Split a Drizzle migration file on its statement breakpoints. */
export function splitMigrationStatements(sql: string): string[] {
  return sql
    .split(/-->\s*statement-breakpoint/)
    .map(statement => statement.trim())
    .filter(statement => statement.length > 0);
}

export function parseMigrationFile(
  filename: string,
  content: string
): MigrationFile {
  return {
    filename,
    sha256: sha256Hex(content),
    statements: splitMigrationStatements(content),
  };
}

export function loadMigrationFiles(dir: string): MigrationFile[] {
  return readdirSync(dir)
    .filter(name => name.endsWith(".sql"))
    .sort()
    .map(name =>
      parseMigrationFile(name, readFileSync(path.join(dir, name), "utf8"))
    );
}

/**
 * Candidate locations for the committed migrations, in priority order:
 * explicit override, next to the standalone bundle (dist/drizzle, copied by
 * scripts/prepare-standalone-dist.mjs), repo root (dev / cwd=repo), and
 * relative to this module in the source tree (server/_core -> ../../drizzle).
 */
export function migrationDirCandidates(
  env: NodeJS.ProcessEnv = process.env
): string[] {
  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidates = [
    env.NSOS_MIGRATIONS_DIR,
    path.join(moduleDir, "drizzle"),
    path.join(process.cwd(), "drizzle"),
    path.join(process.cwd(), "dist", "drizzle"),
    path.resolve(moduleDir, "..", "..", "drizzle"),
  ].filter((candidate): candidate is string => Boolean(candidate));
  return Array.from(new Set(candidates));
}

export function resolveMigrationsDir(
  env: NodeJS.ProcessEnv = process.env
): string {
  for (const candidate of migrationDirCandidates(env)) {
    if (
      existsSync(candidate) &&
      readdirSync(candidate).some(name => name.endsWith(".sql"))
    ) {
      return candidate;
    }
  }
  throw new Error(
    "NSOS migrations directory not found (looked in: " +
      migrationDirCandidates(env).join(", ") +
      ")"
  );
}

/**
 * Pure planning step (unit-tested): given the files on disk and what the
 * tracking tables already record, decide what still needs to run.
 * Throws on any hash mismatch so edited history is never silently applied.
 */
export function planMigrations(
  files: MigrationFile[],
  appliedFiles: ReadonlyMap<string, string>,
  appliedStatements: ReadonlyMap<string, string>
): MigrationPlanItem[] {
  return files.map(file => {
    const recordedFileHash = appliedFiles.get(file.filename);
    if (recordedFileHash !== undefined && recordedFileHash !== file.sha256) {
      throw new Error(
        `Migration ${file.filename} hash mismatch: recorded ${recordedFileHash}, on disk ${file.sha256}. ` +
          "Committed migrations must not be edited after being applied."
      );
    }
    const pendingStatementIndexes: number[] = [];
    file.statements.forEach((statement, index) => {
      const key = `${file.filename}#${index}`;
      const recordedStatementHash = appliedStatements.get(key);
      if (recordedStatementHash === undefined) {
        pendingStatementIndexes.push(index);
      } else if (recordedStatementHash !== sha256Hex(statement)) {
        throw new Error(
          `Migration ${file.filename} statement ${index} hash mismatch. ` +
            "Committed migrations must not be edited after being applied."
        );
      }
    });
    return {
      file,
      pendingStatementIndexes,
      alreadyApplied: recordedFileHash !== undefined,
    };
  });
}

/**
 * Resumability for partially-applied DDL.
 *
 * MySQL DDL commits implicitly and a staging database may already contain
 * schema from an earlier, untracked/partial run (observed on Enzonic:
 * migration 0054 statement 6, CREATE INDEX
 * `program_certificate_school_policy_idx`, failed ER_DUP_KEYNAME even though
 * no earlier committed migration creates that index). Re-running must not
 * die on objects that already exist — but silently swallowing
 * "already exists" errors could mask a genuinely different object, so a
 * statement is only treated as already applied when BOTH:
 *   1. the error is the specific benign code for that statement kind
 *      (1061 duplicate key name, 1050 table exists, 1060 duplicate column,
 *      1091 can't drop a missing key), and
 *   2. information_schema shows the existing object matches what the
 *      statement would create (index: same table, columns in order, and
 *      uniqueness; column: same base type family; table: every expected
 *      column present; dropped index: confirmed absent).
 * Anything else rethrows. ER_DUP_ENTRY and all other errors are never
 * tolerated.
 */
export type AlreadyExistsTarget =
  | {
      kind: "index";
      table: string;
      index: string;
      columns: string[];
      unique: boolean;
    }
  | { kind: "table"; table: string; columns: string[] }
  | { kind: "column"; table: string; column: string; baseType: string }
  | { kind: "droppedIndex"; table: string; index: string };

function parseColumnList(list: string): string[] {
  return list
    .split(",")
    .map(part => part.trim().replace(/`/g, "").split(/\s+/)[0] ?? "")
    .filter(Boolean);
}

/** Base type family, normalised across MySQL 8.4 / MariaDB spellings. */
export function normaliseBaseType(type: string): string {
  const base = type.toLowerCase().replace(/\(.*$/, "").trim();
  if (base === "boolean" || base === "bool") return "tinyint";
  if (base === "integer") return "int";
  return base;
}

/** Parse a DDL statement into the object it creates/drops, if recognisable. */
export function parseAlreadyExistsTarget(
  statement: string
): AlreadyExistsTarget | null {
  const sql = statement.trim().replace(/;\s*$/, "");
  let match = sql.match(
    /^CREATE\s+(UNIQUE\s+)?INDEX\s+`([^`]+)`\s+ON\s+`([^`]+)`\s*\(([^)]*)\)/i
  );
  if (match) {
    return {
      kind: "index",
      unique: Boolean(match[1]),
      index: match[2]!,
      table: match[3]!,
      columns: parseColumnList(match[4]!),
    };
  }
  match = sql.match(
    /^ALTER\s+TABLE\s+`([^`]+)`\s+ADD\s+(UNIQUE\s+)?(?:INDEX|KEY|CONSTRAINT)\s+`([^`]+)`\s*(UNIQUE\s*)?\(([^)]*)\)/i
  );
  if (match) {
    return {
      kind: "index",
      table: match[1]!,
      unique: Boolean(match[2] || match[4]),
      index: match[3]!,
      columns: parseColumnList(match[5]!),
    };
  }
  match = sql.match(/^ALTER\s+TABLE\s+`([^`]+)`\s+DROP\s+INDEX\s+`([^`]+)`/i);
  if (match) {
    return { kind: "droppedIndex", table: match[1]!, index: match[2]! };
  }
  match = sql.match(
    /^ALTER\s+TABLE\s+`([^`]+)`\s+ADD\s+(?:COLUMN\s+)?`([^`]+)`\s+([a-z]+)/i
  );
  if (match) {
    return {
      kind: "column",
      table: match[1]!,
      column: match[2]!,
      baseType: normaliseBaseType(match[3]!),
    };
  }
  match = sql.match(
    /^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`([^`]+)`\s*\(([\s\S]*)\)\s*(?:ENGINE\b[\s\S]*)?$/i
  );
  if (match) {
    // Column definitions are the top-level entries starting with a
    // backticked name; CONSTRAINT/PRIMARY/UNIQUE/KEY entries are not.
    const columns: string[] = [];
    let depth = 0;
    let current = "";
    const entries: string[] = [];
    for (const char of match[2]!) {
      if (char === "(") depth += 1;
      if (char === ")") depth -= 1;
      if (char === "," && depth === 0) {
        entries.push(current);
        current = "";
      } else {
        current += char;
      }
    }
    if (current.trim()) entries.push(current);
    for (const entry of entries) {
      const column = entry.trim().match(/^`([^`]+)`/);
      if (column) columns.push(column[1]!);
    }
    return { kind: "table", table: match[1]!, columns };
  }
  return null;
}

const BENIGN_ERROR_CODES: Record<AlreadyExistsTarget["kind"], string[]> = {
  index: ["ER_DUP_KEYNAME"],
  table: ["ER_TABLE_EXISTS_ERROR"],
  column: ["ER_DUP_FIELDNAME"],
  droppedIndex: ["ER_CANT_DROP_FIELD_OR_KEY"],
};
const BENIGN_ERRNOS: Record<AlreadyExistsTarget["kind"], number[]> = {
  index: [1061],
  table: [1050],
  column: [1060],
  droppedIndex: [1091],
};

export type QueryableConnection = Pick<Connection, "query">;

/**
 * Decide whether a failed DDL statement is verifiably already applied.
 * Returns a human-readable note when it is safe to record the statement as
 * applied, or null when the original error must propagate.
 */
export async function verifyAlreadyAppliedDdl(
  connection: QueryableConnection,
  statement: string,
  error: unknown
): Promise<string | null> {
  const target = parseAlreadyExistsTarget(statement);
  if (!target) return null;
  const code = (error as { code?: unknown })?.code;
  const errno = (error as { errno?: unknown })?.errno;
  const benign =
    (typeof code === "string" &&
      BENIGN_ERROR_CODES[target.kind].includes(code)) ||
    (typeof errno === "number" && BENIGN_ERRNOS[target.kind].includes(errno));
  if (!benign) return null;

  if (target.kind === "index" || target.kind === "droppedIndex") {
    const [rows] = await connection.query(
      "SELECT `COLUMN_NAME` AS columnName, `NON_UNIQUE` AS nonUnique " +
        "FROM `information_schema`.`STATISTICS` " +
        "WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = ? AND `INDEX_NAME` = ? " +
        "ORDER BY `SEQ_IN_INDEX`",
      [target.table, target.index]
    );
    const existing = rows as Array<{
      columnName: string;
      nonUnique: number;
    }>;
    if (target.kind === "droppedIndex") {
      return existing.length === 0
        ? `index ${target.index} on ${target.table} already absent`
        : null;
    }
    const existingColumns = existing.map(row => row.columnName);
    const existingUnique =
      existing.length > 0 && Number(existing[0]!.nonUnique) === 0;
    const matches =
      existingColumns.length === target.columns.length &&
      existingColumns.every((column, i) => column === target.columns[i]) &&
      existingUnique === target.unique;
    return matches
      ? `index ${target.index} on ${target.table} (${target.columns.join(", ")}) already exists with matching definition`
      : null;
  }

  if (target.kind === "column") {
    const [rows] = await connection.query(
      "SELECT `DATA_TYPE` AS dataType FROM `information_schema`.`COLUMNS` " +
        "WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = ? AND `COLUMN_NAME` = ?",
      [target.table, target.column]
    );
    const existing = rows as Array<{ dataType: string }>;
    const existingType =
      existing.length === 1 ? normaliseBaseType(existing[0]!.dataType) : "";
    // MariaDB implements JSON as LONGTEXT (MySQL 8.4 reports "json"), so
    // accept that alias for an expected json column.
    const typeMatches =
      existingType === target.baseType ||
      (target.baseType === "json" && existingType === "longtext");
    return existing.length === 1 && typeMatches
      ? `column ${target.table}.${target.column} (${target.baseType}) already exists`
      : null;
  }

  // table: every column the CREATE TABLE defines must already be present
  // (extra columns from later migrations are fine).
  const [rows] = await connection.query(
    "SELECT `COLUMN_NAME` AS columnName FROM `information_schema`.`COLUMNS` " +
      "WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = ?",
    [target.table]
  );
  const existing = new Set(
    (rows as Array<{ columnName: string }>).map(row => row.columnName)
  );
  return existing.size > 0 &&
    target.columns.every(column => existing.has(column))
    ? `table ${target.table} already exists with all ${target.columns.length} expected columns`
    : null;
}

async function ensureTrackingTables(connection: Connection) {
  await connection.query(
    "CREATE TABLE IF NOT EXISTS `__nsos_migrations` (" +
      "`filename` varchar(255) NOT NULL, `sha256` char(64) NOT NULL, " +
      "`applied_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`filename`))"
  );
  await connection.query(
    "CREATE TABLE IF NOT EXISTS `__nsos_migration_statements` (" +
      "`filename` varchar(255) NOT NULL, `statement_index` int NOT NULL, `sha256` char(64) NOT NULL, " +
      "`applied_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY (`filename`, `statement_index`))"
  );
}

export type StagingSetupResult = {
  migrations: {
    filesTotal: number;
    filesApplied: number;
    statementsApplied: number;
    statementsAlreadyApplied: number;
    filesSkipped: number;
  } | null;
  seeded: boolean;
};

async function runMigrations(
  connection: Connection,
  dir: string,
  log: (message: string) => void
) {
  const files = loadMigrationFiles(dir);
  if (files.length === 0)
    throw new Error(`No migration .sql files found in ${dir}`);
  await ensureTrackingTables(connection);
  const [fileRows] = await connection.query(
    "SELECT `filename`, `sha256` FROM `__nsos_migrations`"
  );
  const [statementRows] = await connection.query(
    "SELECT `filename`, `statement_index`, `sha256` FROM `__nsos_migration_statements`"
  );
  const appliedFiles = new Map<string, string>(
    (fileRows as Array<{ filename: string; sha256: string }>).map(row => [
      row.filename,
      row.sha256,
    ])
  );
  const appliedStatements = new Map<string, string>(
    (
      statementRows as Array<{
        filename: string;
        statement_index: number;
        sha256: string;
      }>
    ).map(row => [`${row.filename}#${row.statement_index}`, row.sha256])
  );

  const plan = planMigrations(files, appliedFiles, appliedStatements);
  let filesApplied = 0;
  let statementsApplied = 0;
  let statementsAlreadyApplied = 0;
  let filesSkipped = 0;
  for (const item of plan) {
    if (item.alreadyApplied && item.pendingStatementIndexes.length === 0) {
      filesSkipped += 1;
      continue;
    }
    for (const index of item.pendingStatementIndexes) {
      const statement = item.file.statements[index]!;
      try {
        await connection.query(statement);
      } catch (error) {
        // Partially-applied/untracked schema: only skip when the existing
        // object verifiably matches (see verifyAlreadyAppliedDdl).
        const alreadyAppliedNote = await verifyAlreadyAppliedDdl(
          connection,
          statement,
          error
        ).catch(() => null);
        if (!alreadyAppliedNote) {
          const code = (error as { code?: unknown }).code;
          throw new Error(
            `Migration ${item.file.filename} statement ${index} failed` +
              (typeof code === "string" ? ` (${code})` : "") +
              ". Statements before it are recorded; fix the cause and re-run to resume.",
            { cause: error }
          );
        }
        statementsAlreadyApplied += 1;
        log(
          `NSOS staging migration ${item.file.filename} statement ${index} already applied, recorded: ${alreadyAppliedNote}`
        );
      }
      await connection.query(
        "INSERT INTO `__nsos_migration_statements` (`filename`, `statement_index`, `sha256`) VALUES (?, ?, ?) " +
          "ON DUPLICATE KEY UPDATE `sha256` = VALUES(`sha256`)",
        [item.file.filename, index, sha256Hex(statement)]
      );
      statementsApplied += 1;
    }
    await connection.query(
      "INSERT INTO `__nsos_migrations` (`filename`, `sha256`) VALUES (?, ?) " +
        "ON DUPLICATE KEY UPDATE `sha256` = VALUES(`sha256`)",
      [item.file.filename, item.file.sha256]
    );
    filesApplied += 1;
    log(
      `NSOS staging migration applied: ${item.file.filename} (${item.pendingStatementIndexes.length} statements)`
    );
  }
  return {
    filesTotal: files.length,
    filesApplied,
    statementsApplied,
    statementsAlreadyApplied,
    filesSkipped,
  };
}

export const STAGING_SEED = {
  ownerOpenIdDefault: "nsos-staging-owner",
  schoolShortCode: "NSOSSTAGING",
  schoolName: "NSOS Synthetic Staging School",
  domainDefault: "nsosstaging.enzonic.dev",
} as const;

/**
 * Idempotent synthetic tenant for staging validation only. Every row is
 * clearly labelled synthetic and uses example.invalid addresses; admissions
 * are disabled so the public site cannot collect real applications.
 */
async function runSeed(
  connection: Connection,
  env: NodeJS.ProcessEnv,
  log: (message: string) => void
) {
  const ownerOpenId = (
    env.OWNER_OPEN_ID || STAGING_SEED.ownerOpenIdDefault
  ).trim();
  const domain = (env.NSOS_STAGING_DOMAIN || STAGING_SEED.domainDefault)
    .trim()
    .toLowerCase();
  if (
    !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/.test(
      domain
    )
  ) {
    throw new Error(`NSOS_STAGING_DOMAIN is not a valid hostname: ${domain}`);
  }

  await connection.query(
    "INSERT INTO `users` (`openId`, `name`, `email`, `loginMethod`, `role`) VALUES (?, ?, ?, ?, ?) " +
      "ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `email` = VALUES(`email`)",
    [
      ownerOpenId,
      "Synthetic Staging Owner",
      "staging-owner@example.invalid",
      "staging-seed",
      "admin",
    ]
  );
  const [userRows] = await connection.query(
    "SELECT `id` FROM `users` WHERE `openId` = ? LIMIT 1",
    [ownerOpenId]
  );
  const ownerId = (userRows as Array<{ id: number }>)[0]?.id;
  if (!ownerId)
    throw new Error("Staging seed failed to resolve the synthetic owner user");

  await connection.query(
    "INSERT INTO `schools` (`name`, `shortCode`, `email`, `state`, `createdBy`) VALUES (?, ?, ?, ?, ?) " +
      "ON DUPLICATE KEY UPDATE `name` = VALUES(`name`), `email` = VALUES(`email`)",
    [
      STAGING_SEED.schoolName,
      STAGING_SEED.schoolShortCode,
      "staging@example.invalid",
      "Lagos",
      ownerId,
    ]
  );
  const [schoolRows] = await connection.query(
    "SELECT `id` FROM `schools` WHERE `shortCode` = ? LIMIT 1",
    [STAGING_SEED.schoolShortCode]
  );
  const schoolId = (schoolRows as Array<{ id: number }>)[0]?.id;
  if (!schoolId)
    throw new Error("Staging seed failed to resolve the synthetic school");

  await connection.query(
    "INSERT INTO `schoolMemberships` (`schoolId`, `userId`, `role`, `status`) VALUES (?, ?, 'owner', 'active') " +
      "ON DUPLICATE KEY UPDATE `role` = 'owner', `status` = 'active'",
    [schoolId, ownerId]
  );

  await connection.query(
    "INSERT INTO `schoolWebsites` (`schoolId`, `headline`, `introduction`, `contactEmail`, `campusLocation`, " +
      "`customDomain`, `domainStatus`, `admissionsEnabled`, `published`) VALUES (?, ?, ?, ?, ?, ?, 'active', 0, 1) " +
      "ON DUPLICATE KEY UPDATE `headline` = VALUES(`headline`), `introduction` = VALUES(`introduction`), " +
      "`customDomain` = VALUES(`customDomain`), `domainStatus` = 'active', `admissionsEnabled` = 0, `published` = 1",
    [
      schoolId,
      "Synthetic staging school — not a real school",
      "This site exists only to validate the NSOS staging deployment. It contains no real school, student or parent data.",
      "staging@example.invalid",
      "Staging (synthetic)",
      domain,
    ]
  );
  log(
    `NSOS staging seed ready: school ${STAGING_SEED.schoolShortCode} (id ${schoolId}) published at ${domain}, ` +
      `owner openId ${ownerOpenId}`
  );
}

export function stagingSetupFlags(env: NodeJS.ProcessEnv = process.env) {
  return {
    runMigrations: env.NSOS_RUN_MIGRATIONS === "1",
    seedStaging: env.NSOS_SEED_STAGING === "1",
  };
}

/**
 * Entry point called from server startup before listen. No-ops unless a
 * flag is set; fails loudly (startup aborts) on any migration/seed error so
 * a half-migrated staging database never silently serves traffic.
 */
export async function maybeRunStagingDatabaseSetup(
  env: NodeJS.ProcessEnv = process.env,
  log: (message: string) => void = message => console.log(message)
): Promise<StagingSetupResult> {
  const flags = stagingSetupFlags(env);
  if (!flags.runMigrations && !flags.seedStaging) {
    return { migrations: null, seeded: false };
  }
  const uri = env.DATABASE_URL;
  if (!uri) {
    throw new Error(
      "NSOS staging database setup is enabled but DATABASE_URL is not configured"
    );
  }
  const connection = await createConnection({
    ...databaseConnectionOptions(uri),
    connectTimeout: 15_000,
    multipleStatements: false,
  });
  try {
    const [lockRows] = await connection.query(
      "SELECT GET_LOCK('nsos_staging_database_setup', 60) AS acquired"
    );
    const acquired = (lockRows as Array<{ acquired: number | null }>)[0]
      ?.acquired;
    if (acquired !== 1) {
      throw new Error(
        "Could not acquire the NSOS staging database setup lock (another instance may be migrating)"
      );
    }
    try {
      const migrations = flags.runMigrations
        ? await runMigrations(connection, resolveMigrationsDir(env), log)
        : null;
      if (flags.seedStaging) await runSeed(connection, env, log);
      if (migrations) {
        log(
          `NSOS staging migrations complete: ${migrations.filesApplied} applied, ` +
            `${migrations.filesSkipped} already applied, ${migrations.statementsApplied} statements run ` +
            `(${migrations.statementsAlreadyApplied} verified already-applied), ` +
            `${migrations.filesTotal} files total`
        );
      }
      return { migrations, seeded: flags.seedStaging };
    } finally {
      await connection
        .query("SELECT RELEASE_LOCK('nsos_staging_database_setup')")
        .catch(() => undefined);
    }
  } finally {
    await connection.end().catch(() => undefined);
  }
}
