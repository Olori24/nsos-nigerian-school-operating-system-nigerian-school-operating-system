import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { canonicalJson } from "../shared/allFeaturesCore";
import { BACKUP_GROUPS, restoreConfirmationOk, validateBackupRestore } from "../shared/backupRestoreCore";

function syntheticBackup(schoolId = 7) {
  const tables: Record<string, unknown[]> = Object.fromEntries(BACKUP_GROUPS.map(key => [key, []]));
  tables.students = [{ id: 1, schoolId, firstName: "Synthetic" }];
  tables.classes = [{ id: 2, schoolId, name: "Synthetic class" }];
  const manifest = BACKUP_GROUPS.map(key => ({ key, label: key, records: tables[key].length }));
  const checksum = createHash("sha256").update(canonicalJson(tables)).digest("hex");
  return { format: "nsos-school-backup", version: 1, exportedAt: "2026-12-30T00:00:00.000Z", schoolId, schoolName: "Synthetic School", manifest, checksum, tables };
}

const currentManifest = BACKUP_GROUPS.map(key => ({ key, label: key, records: key === "students" ? 3 : 0 }));

describe("Backup restore safety", () => {
  it("validates synthetic backup, checksum, manifest and preview differences", () => {
    const backup = syntheticBackup();
    const result = validateBackupRestore({ backup, expectedSchoolId: 7, expectedSchoolName: "Synthetic School", computedChecksum: backup.checksum, currentManifest });
    expect(result.ok).toBe(true);
    expect(result.checksumOk).toBe(true);
    expect(result.totalIncoming).toBe(2);
    expect(result.preview.find(row => row.key === "students")).toMatchObject({ current: 3, incoming: 1, change: -2 });
    expect(result.destructiveGate).toContain("gated");
  });

  it("rejects another school, tampered checksum, manifest mismatch and secrets", () => {
    const other = syntheticBackup(8);
    expect(validateBackupRestore({ backup: other, expectedSchoolId: 7, expectedSchoolName: "Synthetic School", computedChecksum: other.checksum, currentManifest }).ok).toBe(false);
    const backup = syntheticBackup();
    expect(validateBackupRestore({ backup, expectedSchoolId: 7, expectedSchoolName: "Synthetic School", computedChecksum: "0".repeat(64), currentManifest }).errors.join(" ")).toContain("Checksum");
    const badManifest = { ...backup, manifest: backup.manifest.map(row => row.key === "students" ? { ...row, records: 9 } : row) };
    expect(validateBackupRestore({ backup: badManifest, expectedSchoolId: 7, expectedSchoolName: "Synthetic School", computedChecksum: backup.checksum, currentManifest }).ok).toBe(false);
    const secretTables = { ...backup.tables, students: [{ id: 1, schoolId: 7, password: "no" }] };
    const secretChecksum = createHash("sha256").update(canonicalJson(secretTables)).digest("hex");
    const secret = { ...backup, tables: secretTables, checksum: secretChecksum };
    expect(validateBackupRestore({ backup: secret, expectedSchoolId: 7, expectedSchoolName: "Synthetic School", computedChecksum: secretChecksum, currentManifest }).errors.join(" ")).toContain("secret");
  });

  it("exact school name confirmation and owner only wiring", () => {
    expect(restoreConfirmationOk("Synthetic School", "Synthetic School")).toBe(true);
    expect(restoreConfirmationOk("synthetic school", "Synthetic School")).toBe(false);
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    const catalog = readFileSync(new URL("../client/src/lib/featureCatalog.ts", import.meta.url), "utf8");
    const panel = readFileSync(new URL("../client/src/components/BackupRestore.tsx", import.meta.url), "utf8");
    expect(router).toContain("backupRestore: schoolOwnerProcedure");
    expect(router).toContain("dryRunRestore: schoolOwnerProcedure");
    expect(router).toContain("requestRestore: schoolOwnerProcedure");
    expect(home).toContain('id="feature-backup-restore"');
    expect(catalog).toContain('anchor: "feature-backup-restore"');
    expect(catalog).toContain("backup restore download upload safety");
    expect(panel).toContain("Manual backup only");
    expect(panel).toContain("min-h-12");
    expect(panel).not.toContain("automatic cloud backup is on");
  });
});
