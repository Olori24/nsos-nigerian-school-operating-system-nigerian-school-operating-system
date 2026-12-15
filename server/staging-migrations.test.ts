import { describe, expect, it } from "vitest";
import {
  loadMigrationFiles,
  maybeRunStagingDatabaseSetup,
  parseMigrationFile,
  planMigrations,
  resolveMigrationsDir,
  sha256Hex,
  splitMigrationStatements,
  stagingSetupFlags,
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
