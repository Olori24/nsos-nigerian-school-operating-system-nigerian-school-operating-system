// Trust pack: audit trail, role permissions and backup export.
// Pure rules only. The server decides who may open this (owner and admin),
// this file only names what happened and whether a backup is due.

export type TrustAuditCategory = "fees" | "scores" | "attendance" | "parents" | "people" | "data" | "other";

export const TRUST_AUDIT_CATEGORIES: { key: TrustAuditCategory | "all"; label: string }[] = [
  { key: "all", label: "All changes" },
  { key: "fees", label: "Fees and payments" },
  { key: "scores", label: "Scores and results" },
  { key: "attendance", label: "Attendance" },
  { key: "parents", label: "Parents and messages" },
  { key: "people", label: "People and access" },
  { key: "data", label: "Data and backup" },
  { key: "other", label: "Other" },
];

/** Group a raw audit event into a plain category a proprietor understands. */
export function auditCategory(eventType: string): TrustAuditCategory {
  const type = eventType.toLowerCase();
  if (/invoice|payment|fee|refund|bank_account|family_payment|cash_assurance/.test(type)) return "fees";
  if (/score|result|broadsheet|assessment|report_card|grade/.test(type)) return "scores";
  if (/attendance|absence/.test(type)) return "attendance";
  if (/whatsapp|parent_message|message|guardian|pickup|child_release/.test(type)) return "parents";
  if (/export|backup|restore|migration|imported|deletion|retention/.test(type)) return "data";
  if (/invitation|membership|user_|admin_|support_|provider|workspace_created|staff/.test(type)) return "people";
  return "other";
}

const AUDIT_LABELS: Record<string, string> = {
  school_data_exported: "School backup exported",
  scores_bulk_entered: "Scores entered",
  attendance_bulk_recorded: "Attendance recorded",
  invoices_bulk_created: "Invoices created",
  payment_recorded: "Payment recorded",
  family_payment_allocated: "Family payment allocated",
  whatsapp_desk_queued: "WhatsApp messages queued",
  absence_alerts_queued: "Absence alerts queued",
  parent_message_queued_manual: "Parent message queued",
  school_bank_account_created: "School bank account added",
  school_bank_account_status_updated: "School bank account updated",
  institution_workspace_created: "School workspace created",
  guardian_portal_invitation_accepted: "Guardian joined the portal",
  child_released: "Child released to guardian",
  child_release_held: "Child release held",
};

/** Human label for an audit event, never the raw code alone. */
export function auditEventLabel(eventType: string): string {
  if (AUDIT_LABELS[eventType]) return AUDIT_LABELS[eventType];
  const words = eventType.replace(/^ops_/, "").replace(/_recorded$/, "").split("_").filter(Boolean);
  if (!words.length) return "Change recorded";
  const sentence = words.join(" ");
  return sentence.charAt(0).toUpperCase() + sentence.slice(1);
}

export function auditCategoryCounts(events: { eventType: string }[]): Record<TrustAuditCategory, number> {
  const counts: Record<TrustAuditCategory, number> = { fees: 0, scores: 0, attendance: 0, parents: 0, people: 0, data: 0, other: 0 };
  for (const event of events) counts[auditCategory(event.eventType)] += 1;
  return counts;
}

export type BackupFreshness = {
  status: "never" | "fresh" | "due";
  lastExportedAt: string | null;
  hoursSince: number | null;
  nextDueAt: string | null;
  label: string;
};

/** Daily backup rule: a school backup is due again 24 hours after the last one. */
export function backupFreshness(lastExportedAt: string | Date | null | undefined, now: Date = new Date()): BackupFreshness {
  if (!lastExportedAt) {
    return { status: "never", lastExportedAt: null, hoursSince: null, nextDueAt: null, label: "No backup downloaded yet. Download one today and keep it somewhere safe." };
  }
  const last = new Date(lastExportedAt);
  if (Number.isNaN(last.getTime())) {
    return { status: "never", lastExportedAt: null, hoursSince: null, nextDueAt: null, label: "No backup downloaded yet. Download one today and keep it somewhere safe." };
  }
  const hoursSince = Math.max(0, (now.getTime() - last.getTime()) / 3_600_000);
  const nextDueAt = new Date(last.getTime() + 24 * 3_600_000).toISOString();
  if (hoursSince < 24) {
    return { status: "fresh", lastExportedAt: last.toISOString(), hoursSince: Number(hoursSince.toFixed(1)), nextDueAt, label: "Backup is fresh. Download again tomorrow, or any time after big changes." };
  }
  return { status: "due", lastExportedAt: last.toISOString(), hoursSince: Number(hoursSince.toFixed(1)), nextDueAt, label: "Daily backup is due. Download a fresh copy now." };
}

export type BackupManifestEntry = { key: string; label: string; records: number };

export function backupManifestSummary(entries: BackupManifestEntry[]) {
  return {
    tables: entries.length,
    totalRecords: entries.reduce((sum, entry) => sum + Math.max(0, entry.records), 0),
    emptyTables: entries.filter(entry => entry.records === 0).map(entry => entry.key),
  };
}

/** Only the owner and administrators may see the audit trail or take a backup. */
export function canOpenTrustPack(role: string | null | undefined): boolean {
  return role === "owner" || role === "admin";
}

export const TRUST_ROLE_ROWS: { role: string; label: string; canDo: string; backup: boolean }[] = [
  { role: "owner", label: "Owner", canDo: "Everything, including audit trail and backup download", backup: true },
  { role: "admin", label: "Administrator", canDo: "Everything, including audit trail and backup download", backup: true },
  { role: "staff", label: "Office staff", canDo: "Pupils, academics, attendance and communications", backup: false },
  { role: "teacher", label: "Teacher", canDo: "Pupils, academics, attendance, scores and results", backup: false },
  { role: "finance", label: "Finance", canDo: "Pupils, fees, payments and communications", backup: false },
  { role: "parent", label: "Parent", canDo: "Own child portal only", backup: false },
  { role: "student", label: "Student", canDo: "Own portal only", backup: false },
];

const SENSITIVE_BACKUP_KEY = /(?:password|secret|token|credential|encrypted|pinHash|apiKey)/i;

/** Defence in depth: a backup file must never carry secrets, even if a table grows one later. */
export function stripSensitiveBackupFields<T>(value: T): T {
  if (Array.isArray(value)) return value.map(item => stripSensitiveBackupFields(item)) as T;
  if (value && typeof value === "object" && !(value instanceof Date)) {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([key]) => !SENSITIVE_BACKUP_KEY.test(key))
        .map(([key, item]) => [key, stripSensitiveBackupFields(item)]),
    ) as T;
  }
  return value;
}

export function backupFileName(schoolName: string, exportedAt: string | Date): string {
  const slug = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "school";
  const date = new Date(exportedAt);
  const stamp = Number.isNaN(date.getTime()) ? "backup" : date.toISOString().slice(0, 10);
  return `nsos-${slug}-backup-${stamp}.json`;
}
