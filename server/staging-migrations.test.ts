import { describe, expect, it } from "vitest";
import {
  loadMigrationFiles,
  maybeRunStagingDatabaseSetup,
  parseAlreadyExistsTarget,
  parseMigrationFile,
  planMigrations,
  resolveMigrationsDir,
  sha256Hex,
  splitMigrationStatements,
  stagingSetupFlags,
  verifyAlreadyAppliedDdl,
} from "./_core/stagingMigrations";
import { isStagingDatabaseDiagnosticEnabled } from "./_core/stagingDatabaseDiagnostic";

describe("staging database diagnostic gating", () => {
  it("is enabled on Vercel previews", () => {
    expect(isStagingDatabaseDiagnosticEnabled({ VERCEL_ENV: "preview" })).toBe(
      true
    );
  });

  it("is enabled by explicit NSOS_STAGING_DIAGNOSTIC=1 (Enzonic staging)", () => {
    expect(
      isStagingDatabaseDiagnosticEnabled({ NSOS_STAGING_DIAGNOSTIC: "1" })
    ).toBe(true);
  });

  it("stays off in production and by default", () => {
    expect(
      isStagingDatabaseDiagnosticEnabled({ VERCEL_ENV: "production" })
    ).toBe(false);
    expect(
      isStagingDatabaseDiagnosticEnabled({ NSOS_STAGING_DIAGNOSTIC: "0" })
    ).toBe(false);
    expect(isStagingDatabaseDiagnosticEnabled({})).toBe(false);
  });
});

describe("staging setup flags", () => {
  it("requires explicit opt-in", () => {
    expect(stagingSetupFlags({})).toEqual({
      runMigrations: false,
      seedStaging: false,
    });
    expect(
      stagingSetupFlags({ NSOS_RUN_MIGRATIONS: "1", NSOS_SEED_STAGING: "1" })
    ).toEqual({
      runMigrations: true,
      seedStaging: true,
    });
    expect(
      stagingSetupFlags({ NSOS_RUN_MIGRATIONS: "true" }).runMigrations
    ).toBe(false);
  });

  it("no-ops without flags and without touching the database", async () => {
    await expect(maybeRunStagingDatabaseSetup({})).resolves.toEqual({
      migrations: null,
      seeded: false,
    });
  });

  it("fails loudly when enabled without DATABASE_URL", async () => {
    await expect(
      maybeRunStagingDatabaseSetup({ NSOS_RUN_MIGRATIONS: "1" })
    ).rejects.toThrow(/DATABASE_URL/);
  });
});

describe("migration statement splitting", () => {
  it("splits on drizzle statement breakpoints and trims empties", () => {
    const sql =
      "CREATE TABLE a (id int);\n--> statement-breakpoint\nCREATE TABLE b (id int);\n";
    expect(splitMigrationStatements(sql)).toEqual([
      "CREATE TABLE a (id int);",
      "CREATE TABLE b (id int);",
    ]);
  });

  it("keeps a single-statement file intact, including semicolons in strings", () => {
    const sql = "INSERT INTO t VALUES ('a;b');";
    expect(splitMigrationStatements(sql)).toEqual([sql]);
  });
});

describe("migration planning", () => {
  const fileA = parseMigrationFile(
    "0000_a.sql",
    "CREATE TABLE a (id int);--> statement-breakpoint\nCREATE TABLE b (id int);"
  );
  const fileB = parseMigrationFile(
    "0001_b.sql",
    "ALTER TABLE a ADD COLUMN name varchar(10);"
  );

  it("plans everything on a fresh database", () => {
    const plan = planMigrations([fileA, fileB], new Map(), new Map());
    expect(plan.map(item => item.pendingStatementIndexes)).toEqual([
      [0, 1],
      [0],
    ]);
    expect(plan.every(item => !item.alreadyApplied)).toBe(true);
  });

  it("skips fully applied files (idempotent re-run)", () => {
    const appliedFiles = new Map([
      [fileA.filename, fileA.sha256],
      [fileB.filename, fileB.sha256],
    ]);
    const appliedStatements = new Map([
      [`${fileA.filename}#0`, sha256Hex(fileA.statements[0]!)],
      [`${fileA.filename}#1`, sha256Hex(fileA.statements[1]!)],
      [`${fileB.filename}#0`, sha256Hex(fileB.statements[0]!)],
    ]);
    const plan = planMigrations(
      [fileA, fileB],
      appliedFiles,
      appliedStatements
    );
    expect(plan.map(item => item.pendingStatementIndexes)).toEqual([[], []]);
    expect(plan.every(item => item.alreadyApplied)).toBe(true);
  });

  it("resumes a half-applied file from the first unrecorded statement", () => {
    const appliedStatements = new Map([
      [`${fileA.filename}#0`, sha256Hex(fileA.statements[0]!)],
    ]);
    const plan = planMigrations([fileA], new Map(), appliedStatements);
    expect(plan[0]!.pendingStatementIndexes).toEqual([1]);
  });

  it("fails loudly on a file hash mismatch", () => {
    const appliedFiles = new Map([[fileA.filename, "0".repeat(64)]]);
    expect(() => planMigrations([fileA], appliedFiles, new Map())).toThrow(
      /hash mismatch/
    );
  });

  it("fails loudly on a statement hash mismatch", () => {
    const appliedStatements = new Map([
      [`${fileA.filename}#0`, "0".repeat(64)],
    ]);
    expect(() => planMigrations([fileA], new Map(), appliedStatements)).toThrow(
      /hash mismatch/
    );
  });
});

describe("committed migrations on disk", () => {
  it("resolves the repo drizzle directory and loads files in order", () => {
    const dir = resolveMigrationsDir({});
    const files = loadMigrationFiles(dir);
    expect(files.length).toBeGreaterThanOrEqual(69);
    expect(files[0]!.filename).toMatch(/^0000_/);
    const filenames = files.map(file => file.filename);
    expect(filenames).toEqual([...filenames].sort());
    for (const file of files) {
      expect(file.statements.length).toBeGreaterThan(0);
      expect(file.sha256).toMatch(/^[0-9a-f]{64}$/);
    }
  });
});

describe("already-applied DDL verification (partial/untracked schema)", () => {
  const indexStatement =
    "CREATE INDEX `program_certificate_school_policy_idx` ON `programCertificates` (`schoolId`,`policyId`);";
  const dupKey = Object.assign(new Error("Duplicate key name"), {
    code: "ER_DUP_KEYNAME",
    errno: 1061,
  });
  const fakeConnection = (rows: unknown[]) =>
    ({ query: async () => [rows] }) as never;

  it("parses index, table, column and dropped-index targets", () => {
    expect(parseAlreadyExistsTarget(indexStatement)).toEqual({
      kind: "index",
      table: "programCertificates",
      index: "program_certificate_school_policy_idx",
      columns: ["schoolId", "policyId"],
      unique: false,
    });
    expect(
      parseAlreadyExistsTarget(
        "ALTER TABLE `providerConfigurations` ADD CONSTRAINT `providerConfiguration_school_channel_unique` UNIQUE(`schoolId`,`channel`);"
      )
    ).toMatchObject({ kind: "index", unique: true });
    expect(
      parseAlreadyExistsTarget(
        "ALTER TABLE `schools` ADD COLUMN `motto` varchar(255);"
      )
    ).toEqual({
      kind: "column",
      table: "schools",
      column: "motto",
      baseType: "varchar",
    });
    expect(
      parseAlreadyExistsTarget(
        "ALTER TABLE `providerConfigurations` DROP INDEX `providerConfiguration_school_category_unique`;"
      )
    ).toMatchObject({ kind: "droppedIndex" });
    expect(
      parseAlreadyExistsTarget(
        "CREATE TABLE `t` (`id` int NOT NULL, `name` varchar(10), CONSTRAINT `t_id` PRIMARY KEY(`id`));"
      )
    ).toEqual({ kind: "table", table: "t", columns: ["id", "name"] });
    expect(parseAlreadyExistsTarget("UPDATE `t` SET `x` = 1;")).toBeNull();
  });

  it("skips a duplicate index only when columns and uniqueness match", async () => {
    await expect(
      verifyAlreadyAppliedDdl(
        fakeConnection([
          { columnName: "schoolId", nonUnique: 1 },
          { columnName: "policyId", nonUnique: 1 },
        ]),
        indexStatement,
        dupKey
      )
    ).resolves.toMatch(/already exists with matching definition/);
  });

  it("does not skip a duplicate index with different columns or uniqueness", async () => {
    await expect(
      verifyAlreadyAppliedDdl(
        fakeConnection([{ columnName: "schoolId", nonUnique: 1 }]),
        indexStatement,
        dupKey
      )
    ).resolves.toBeNull();
    await expect(
      verifyAlreadyAppliedDdl(
        fakeConnection([
          { columnName: "policyId", nonUnique: 1 },
          { columnName: "schoolId", nonUnique: 1 },
        ]),
        indexStatement,
        dupKey
      )
    ).resolves.toBeNull();
    await expect(
      verifyAlreadyAppliedDdl(
        fakeConnection([
          { columnName: "schoolId", nonUnique: 0 },
          { columnName: "policyId", nonUnique: 0 },
        ]),
        indexStatement,
        dupKey
      )
    ).resolves.toBeNull();
  });

  it("never tolerates other error codes, even for recognisable DDL", async () => {
    const rows = [
      { columnName: "schoolId", nonUnique: 1 },
      { columnName: "policyId", nonUnique: 1 },
    ];
    for (const error of [
      Object.assign(new Error("dup entry"), {
        code: "ER_DUP_ENTRY",
        errno: 1062,
      }),
      Object.assign(new Error("no table"), {
        code: "ER_NO_SUCH_TABLE",
        errno: 1146,
      }),
      new Error("boom"),
    ]) {
      await expect(
        verifyAlreadyAppliedDdl(fakeConnection(rows), indexStatement, error)
      ).resolves.toBeNull();
    }
  });

  it("verifies duplicate table and column, and rejects mismatches", async () => {
    const tableExists = Object.assign(new Error("exists"), {
      code: "ER_TABLE_EXISTS_ERROR",
      errno: 1050,
    });
    const createTable =
      "CREATE TABLE `t` (`id` int NOT NULL, `name` varchar(10));";
    await expect(
      verifyAlreadyAppliedDdl(
        fakeConnection([
          { columnName: "id" },
          { columnName: "name" },
          { columnName: "extra" },
        ]),
        createTable,
        tableExists
      )
    ).resolves.toMatch(/already exists/);
    await expect(
      verifyAlreadyAppliedDdl(
        fakeConnection([{ columnName: "id" }]),
        createTable,
        tableExists
      )
    ).resolves.toBeNull();

    const dupField = Object.assign(new Error("dup"), {
      code: "ER_DUP_FIELDNAME",
      errno: 1060,
    });
    const addColumn =
      "ALTER TABLE `schools` ADD `active` boolean DEFAULT false NOT NULL;";
    await expect(
      verifyAlreadyAppliedDdl(
        fakeConnection([{ dataType: "tinyint" }]),
        addColumn,
        dupField
      )
    ).resolves.toMatch(/already exists/);
    await expect(
      verifyAlreadyAppliedDdl(
        fakeConnection([{ dataType: "varchar" }]),
        addColumn,
        dupField
      )
    ).resolves.toBeNull();
  });

  it("verifies an already-dropped index is absent", async () => {
    const cantDrop = Object.assign(new Error("cant drop"), {
      code: "ER_CANT_DROP_FIELD_OR_KEY",
      errno: 1091,
    });
    const drop =
      "ALTER TABLE `providerConfigurations` DROP INDEX `providerConfiguration_school_category_unique`;";
    await expect(
      verifyAlreadyAppliedDdl(fakeConnection([]), drop, cantDrop)
    ).resolves.toMatch(/already absent/);
    await expect(
      verifyAlreadyAppliedDdl(
        fakeConnection([{ columnName: "schoolId", nonUnique: 0 }]),
        drop,
        cantDrop
      )
    ).resolves.toBeNull();
  });

  it("audit: no committed migration creates the same index/table/column twice", () => {
    const files = loadMigrationFiles(resolveMigrationsDir({}));
    const seen = new Map<string, string>();
    for (const file of files) {
      file.statements.forEach((statement, index) => {
        const target = parseAlreadyExistsTarget(statement);
        if (!target || target.kind === "droppedIndex") return;
        const key =
          target.kind === "index"
            ? `index:${target.table}.${target.index}`
            : target.kind === "table"
              ? `table:${target.table}`
              : `column:${target.table}.${target.column}`;
        expect(
          seen.has(key),
          `${key} created by both ${seen.get(key)} and ${file.filename}#${index}`
        ).toBe(false);
        seen.set(key, `${file.filename}#${index}`);
      });
    }
    // The Enzonic failure was partial untracked schema, not a duplicate
    // inside the committed set: this index is created exactly once.
    expect(
      seen.get(
        "index:programCertificates.program_certificate_school_policy_idx"
      )
    ).toBe("0054_loud_xavin.sql#6");
  });
});
