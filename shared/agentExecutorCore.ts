/**
 * NSOS Agent executor, first slice.
 *
 * The agent may read aggregate school numbers and draft text. Anything that
 * would send a message, move money, delete, export or update a record is
 * never executed here. It becomes an approval queue item for the school
 * owner, and even an approved item is marked approved_not_executed in this
 * slice. Approval records intent only.
 */

export const AGENT_EXECUTOR_READ_ACTIONS = [
  "fees_summary",
  "attendance_summary",
  "reminder_draft",
] as const;

export const AGENT_EXECUTOR_APPROVAL_ACTIONS = [
  "send_message",
  "record_payment",
  "delete_record",
  "export_data",
  "update_record",
] as const;

export type AgentExecutorApprovalAction =
  (typeof AGENT_EXECUTOR_APPROVAL_ACTIONS)[number];

export type AgentExecutorStatus =
  | "pending"
  | "approved_not_executed"
  | "rejected"
  | "expired"
  | "blocked";

export type AgentExecutorEffect = {
  actionType: AgentExecutorApprovalAction;
  /** Structured, bounded parameters. No recipient lists, no secrets. */
  params: Record<string, string | number | boolean>;
};

export type AgentExecutorApprovalItem = {
  id: number;
  schoolId: number;
  requestedBy: number;
  actionType: AgentExecutorApprovalAction;
  summary: string;
  effect: AgentExecutorEffect;
  effectHash: string;
  idempotencyKey: string;
  status: AgentExecutorStatus;
  expiresAt: string;
  createdAt: string;
  decidedBy: number | null;
  decidedAt: string | null;
  executed: false;
};

export type AgentExecutorFeesSummary = {
  invoiceCount: number;
  draftCount: number;
  issuedCount: number;
  partialCount: number;
  paidCount: number;
  overdueCount: number;
  totalInvoicedNgn: number;
  totalCollectedNgn: number;
  totalOutstandingNgn: number;
  collectionRatePercent: number;
};

export type AgentExecutorAttendanceSummary = {
  recordCount: number;
  presentCount: number;
  lateCount: number;
  absentCount: number;
  excusedCount: number;
  attendanceRatePercent: number;
  recentRecordCount: number;
  recentAttendanceRatePercent: number;
  latestAttendanceDate: string | null;
};

export const AGENT_EXECUTOR_LIMITS = [
  "Reads show school totals only. No pupil or parent names leave the school record.",
  "Drafts are text only. Nothing is sent from this panel.",
  "Send, money, delete, export and record update requests wait in the approval queue.",
  "Approving in this slice records your decision only. It does not send, charge, delete, export or update anything.",
  "Approval items expire and carry a fingerprint of the exact effect you reviewed.",
] as const;

export function isApprovalAction(
  value: string
): value is AgentExecutorApprovalAction {
  return (AGENT_EXECUTOR_APPROVAL_ACTIONS as readonly string[]).includes(
    value
  );
}

/** Deterministic JSON with sorted keys, used for the effect fingerprint. */
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") {
    return JSON.stringify(value) ?? "null";
  }
  if (Array.isArray(value)) {
    return `[${value.map(item => canonicalJson(item)).join(",")}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, item]) => item !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries
    .map(([key, item]) => `${JSON.stringify(key)}:${canonicalJson(item)}`)
    .join(",")}}`;
}

const PARAM_RULES: Record<
  AgentExecutorApprovalAction,
  Record<string, "string" | "number" | "boolean">
> = {
  send_message: { channel: "string", audience: "string", draftText: "string" },
  record_payment: { amountNgn: "number", method: "string", invoiceId: "number" },
  delete_record: { recordType: "string", recordId: "number" },
  export_data: { exportType: "string", format: "string" },
  update_record: {
    recordType: "string",
    recordId: "number",
    field: "string",
    newValue: "string",
  },
};

const PARAM_CHOICES: Record<string, readonly string[]> = {
  channel: ["sms", "whatsapp", "email"],
  audience: ["fee_defaulters", "all_parents", "staff"],
  method: ["cash", "bank_transfer", "card", "pos", "cheque", "other"],
  recordType: ["student", "staff", "invoice", "announcement", "class"],
  exportType: ["fees", "attendance", "students", "results"],
  format: ["csv", "pdf"],
};

/**
 * Validate and normalise an approval effect. Unknown actions, unknown
 * fields, oversized text and out of range numbers are refused so the queue
 * can never carry an effect this slice does not understand.
 */
export function normaliseEffect(input: {
  actionType: string;
  params: Record<string, unknown>;
}): AgentExecutorEffect {
  if (!isApprovalAction(input.actionType)) {
    throw new Error(
      "That action is not on the agent executor allowlist. Reads and drafts run directly. Send, money, delete, export and record update requests go to the approval queue."
    );
  }
  const rules = PARAM_RULES[input.actionType];
  const params: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(input.params ?? {})) {
    const rule = rules[key];
    if (!rule) {
      throw new Error(`Field ${key} is not allowed for ${input.actionType}.`);
    }
    if (rule === "string") {
      if (typeof value !== "string") throw new Error(`Field ${key} must be text.`);
      const text = value.trim();
      const max = key === "draftText" ? 600 : 80;
      if (!text || text.length > max) {
        throw new Error(`Field ${key} must be between 1 and ${max} characters.`);
      }
      const choices = PARAM_CHOICES[key];
      if (choices && !choices.includes(text)) {
        throw new Error(`Field ${key} must be one of: ${choices.join(", ")}.`);
      }
      params[key] = text;
    } else if (rule === "number") {
      const num = typeof value === "number" ? value : Number(value);
      if (!Number.isFinite(num) || num <= 0) {
        throw new Error(`Field ${key} must be a positive number.`);
      }
      if (key === "amountNgn" && num > 100_000_000) {
        throw new Error("Field amountNgn is above the approval queue limit.");
      }
      params[key] = key === "amountNgn" ? Math.round(num * 100) / 100 : Math.trunc(num);
    } else {
      if (typeof value !== "boolean") throw new Error(`Field ${key} must be true or false.`);
      params[key] = value;
    }
  }
  for (const key of Object.keys(rules)) {
    if (key === "invoiceId") continue;
    if (!(key in params)) throw new Error(`Field ${key} is required for ${input.actionType}.`);
  }
  return { actionType: input.actionType, params };
}

export function effectSummary(effect: AgentExecutorEffect): string {
  const p = effect.params;
  switch (effect.actionType) {
    case "send_message":
      return `Send a ${String(p.channel)} message to ${String(p.audience).replaceAll("_", " ")}`;
    case "record_payment":
      return `Record a payment of NGN ${Number(p.amountNgn).toLocaleString("en-NG")} by ${String(p.method).replaceAll("_", " ")}`;
    case "delete_record":
      return `Delete ${String(p.recordType)} record ${String(p.recordId)}`;
    case "export_data":
      return `Export ${String(p.exportType)} data as ${String(p.format).toUpperCase()}`;
    case "update_record":
      return `Update ${String(p.field)} on ${String(p.recordType)} record ${String(p.recordId)}`;
  }
}

export function buildReminderDraft(input: {
  schoolName: string;
  fees: AgentExecutorFeesSummary;
  tone?: "gentle" | "firm";
}): { draftText: string; sent: false; basedOn: string } {
  const outstanding = input.fees.totalOutstandingNgn;
  const openCount =
    input.fees.issuedCount + input.fees.partialCount + input.fees.overdueCount;
  const money = `NGN ${Math.round(outstanding).toLocaleString("en-NG")}`;
  const opening =
    input.tone === "firm"
      ? "This is a firm reminder from the school office."
      : "Warm greetings from the school office.";
  const draftText =
    openCount === 0 || outstanding <= 0
      ? `${opening} ${input.schoolName} has no open fee balance on record right now. Thank you to every family that has completed payment. Please contact the office if your receipt does not match our record.`
      : `${opening} Our records at ${input.schoolName} still show ${openCount} open fee invoice${openCount === 1 ? "" : "s"} with a combined balance of ${money}. Kindly complete payment or visit the office to agree a payment plan this week. If you have already paid, please share your receipt so we can update your record. Thank you.`;
  return {
    draftText,
    sent: false,
    basedOn: `Aggregate fees only: ${openCount} open invoices, ${money} outstanding. No pupil or parent names were used.`,
  };
}

export function approvalStatusLabel(status: AgentExecutorStatus): string {
  switch (status) {
    case "pending":
      return "Waiting for owner decision";
    case "approved_not_executed":
      return "Approved, not executed";
    case "rejected":
      return "Rejected";
    case "expired":
      return "Expired";
    case "blocked":
      return "Blocked, effect changed";
  }
}
