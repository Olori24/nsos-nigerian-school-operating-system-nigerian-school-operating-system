// Backup restore safety core. Pure validation only, no database writes.
// A restore file must belong to this school, carry a matching SHA256
// checksum, match its manifest counts, and contain no secret fields.

export const BACKUP_GROUPS = [
  "sessions", "terms", "departments", "staff", "guardians", "students",
  "classes", "subjects", "classSubjects", "enrollments", "timetable",
  "attendance", "assessments", "scores", "resultPublications",
  "feeStructures", "invoices", "payments", "announcements", "messageLogs",
  "admissions", "memberships", "auditEvents", "studentGuardians",
  "invoiceLineItems",
] as const;

export type BackupGroup = (typeof BACKUP_GROUPS)[number];

const SENSITIVE_KEY = /(?:password|secret|token|credential|encrypted|pinHash|apiKey)/i;

export type BackupFileShape = {
  format?: unknown;
  version?: unknown;
  exportedAt?: unknown;
  schoolId?: unknown;
  schoolName?: unknown;
  checksum?: unknown;
  manifest?: unknown;
  tables?: unknown;
};

export type RestorePreviewRow = {
  key: string;
  label: string;
  current: number;
  incoming: number;
  change: number;
};

export type RestoreValidation = {
  ok: boolean;
  errors: string[];
  warnings: string[];
  schoolId: number | null;
  schoolName: string | null;
  exportedAt: string | null;
  checksumOk: boolean;
  totalIncoming: number;
  totalCurrent: number;
  preview: RestorePreviewRow[];
  destructiveGate: string;
};

export const RESTORE_DESTRUCTIVE_GATE =
  "Destructive restore is gated. Validation, preview, dry run and rollback snapshot are live. Replacing live records needs a scheduled restore window, a verified rollback file kept outside School OS, and owner approval recorded before any record is deleted or overwritten.";

function hasSensitiveKey(value: unknown, depth = 0): boolean {
  if (depth > 8 || !value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(item => hasSensitiveKey(item, depth + 1));
  return Object.entries(value as Record<string, unknown>).some(
    ([key, item]) => SENSITIVE_KEY.test(key) || hasSensitiveKey(item, depth + 1),
  );
}

export function validateBackupRestore(input: {
  backup: BackupFileShape;
  expectedSchoolId: number;
  expectedSchoolName: string;
  computedChecksum: string;
  currentManifest: { key: string; label: string; records: number }[];
}): RestoreValidation {
  const errors: string[] = [];
  const warnings: string[] = [];
  const backup = input.backup ?? {};
  if (backup.format !== "nsos-school-backup") errors.push("This is not a School OS backup file.");
  if (backup.version !== 1) errors.push("Backup version is not supported. Only version 1 can be checked.");
  const schoolId = typeof backup.schoolId === "number" ? backup.schoolId : null;
  if (schoolId !== input.expectedSchoolId) errors.push("This backup belongs to another school. Restore stopped.");
  const schoolName = typeof backup.schoolName === "string" ? backup.schoolName : null;
  if (schoolName && schoolName !== input.expectedSchoolName) {
    warnings.push("School name in the file differs from the current school name. Check before any restore.");
  }
  const checksum = typeof backup.checksum === "string" ? backup.checksum.toLowerCase() : "";
  const checksumOk = /^[0-9a-f]{64}$/.test(checksum) && checksum === input.computedChecksum.toLowerCase();
  if (!checksumOk) errors.push("Checksum does not match. The file may be changed or damaged. Restore stopped.");

  const tables = backup.tables && typeof backup.tables === "object" && !Array.isArray(backup.tables)
    ? (backup.tables as Record<string, unknown>)
    : null;
  if (!tables) errors.push("Backup tables are missing.");
  const manifest = Array.isArray(backup.manifest) ? backup.manifest : null;
  if (!manifest) errors.push("Backup manifest is missing.");

  const manifestByKey = new Map<string, { label: string; records: number }>();
  for (const entry of manifest ?? []) {
    if (entry && typeof entry === "object") {
      const row = entry as Record<string, unknown>;
      if (typeof row.key === "string" && typeof row.records === "number") {
        manifestByKey.set(row.key, { label: typeof row.label === "string" ? row.label : row.key, records: row.records });
      }
    }
  }

  const preview: RestorePreviewRow[] = [];
  let totalIncoming = 0;
  if (tables) {
    for (const key of Object.keys(tables)) {
      if (!(BACKUP_GROUPS as readonly string[]).includes(key)) {
        errors.push(`Unknown backup group: ${key}. Restore stopped.`);
      }
    }
    for (const key of BACKUP_GROUPS) {
      const rows = tables[key];
      if (!Array.isArray(rows)) {
        errors.push(`Backup group ${key} is missing or is not a list.`);
        continue;
      }
      totalIncoming += rows.length;
      const declared = manifestByKey.get(key);
      if (!declared) errors.push(`Manifest is missing group ${key}.`);
      else if (declared.records !== rows.length) errors.push(`Manifest count for ${key} does not match the file.`);
      for (const row of rows) {
        if (row && typeof row === "object" && "schoolId" in (row as Record<string, unknown>)) {
          if ((row as Record<string, unknown>).schoolId !== input.expectedSchoolId) {
            errors.push(`Group ${key} contains a record for another school. Restore stopped.`);
            break;
          }
        }
      }
      if (hasSensitiveKey(rows)) errors.push(`Group ${key} contains a secret field. Restore stopped.`);
      const current = input.currentManifest.find(entry => entry.key === key);
      preview.push({
        key,
        label: declared?.label ?? current?.label ?? key,
        current: current?.records ?? 0,
        incoming: rows.length,
        change: rows.length - (current?.records ?? 0),
      });
    }
  }
  const totalCurrent = input.currentManifest.reduce((sum, entry) => sum + Math.max(0, entry.records), 0);
  if (totalIncoming === 0) warnings.push("This backup holds no records. Restoring it would clear current records, so it stays gated.");
  return {
    ok: errors.length === 0,
    errors: Array.from(new Set(errors)),
    warnings,
    schoolId,
    schoolName,
    exportedAt: typeof backup.exportedAt === "string" ? backup.exportedAt : null,
    checksumOk,
    totalIncoming,
    totalCurrent,
    preview,
    destructiveGate: RESTORE_DESTRUCTIVE_GATE,
  };
}

export function restoreConfirmationOk(typed: string, schoolName: string): boolean {
  return typed.trim() === schoolName.trim() && schoolName.trim().length > 0;
}
