// Transcript request rules: pure, tenant-agnostic.
// Callers must scope every alumnus and request to one school first.
// Only alumni register members can request. Fees are records only: no
// payment is collected or posted here, and nothing sends automatically.

export type TranscriptStatus =
  | "requested" | "under_review" | "awaiting_clearance" | "approved"
  | "preparing" | "ready" | "dispatched" | "delivered"
  | "rejected" | "cancelled";

export type TranscriptKind = "official" | "student_copy" | "employer" | "university" | "embassy";
export type TranscriptDelivery = "pickup" | "email" | "courier" | "institution";
export type TranscriptPayment = "unpaid" | "paid" | "waived";

export type TranscriptRequestInput = {
  kind?: TranscriptKind | null;
  copies?: number | null;
  delivery?: TranscriptDelivery | null;
  destinationName?: string | null;
  destinationEmail?: string | null;
  destinationAddress?: string | null;
  purpose?: string | null;
  contactEmail?: string | null;
  contactPhone?: string | null;
  feePerCopyNgn?: number | null;
  dueDate?: string | null;
  notes?: string | null;
};

export type TranscriptRequest = {
  kind: TranscriptKind;
  copies: number;
  delivery: TranscriptDelivery;
  destinationName: string | null;
  destinationEmail: string | null;
  destinationAddress: string | null;
  purpose: string | null;
  contactEmail: string | null;
  contactPhone: string | null;
  feePerCopyNgn: number;
  totalFeeNgn: number;
  dueDate: string | null;
  notes: string | null;
};

const clean = (value: unknown, max: number) => {
  const text = String(value ?? "").trim().replace(/\s+/g, " ").slice(0, max);
  return text || null;
};

const isDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

const validEmail = (value: string | null) =>
  value === null || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

export function validateTranscriptRequest(input: TranscriptRequestInput) {
  const errors: string[] = [];
  const kind: TranscriptKind = ["official", "student_copy", "employer", "university", "embassy"].includes(String(input.kind))
    ? (input.kind as TranscriptKind) : "official";
  const delivery: TranscriptDelivery = ["pickup", "email", "courier", "institution"].includes(String(input.delivery))
    ? (input.delivery as TranscriptDelivery) : "pickup";
  const copies = input.copies == null ? 1 : Number(input.copies);
  if (!Number.isInteger(copies) || copies < 1 || copies > 10) {
    errors.push("Copies must be between 1 and 10.");
  }
  const feePerCopyNgn = input.feePerCopyNgn == null ? 0 : Number(input.feePerCopyNgn);
  if (!Number.isFinite(feePerCopyNgn) || feePerCopyNgn < 0 || feePerCopyNgn > 1000000) {
    errors.push("Fee per copy must be zero for a free transcript, or a naira amount up to 1,000,000.");
  }
  const destinationName = clean(input.destinationName, 200);
  const destinationEmail = clean(input.destinationEmail, 320)?.toLowerCase() ?? null;
  const destinationAddress = clean(input.destinationAddress, 500);
  const contactEmail = clean(input.contactEmail, 320)?.toLowerCase() ?? null;
  if (!validEmail(destinationEmail)) errors.push("Enter a valid destination email address, or leave it blank.");
  if (!validEmail(contactEmail)) errors.push("Enter a valid contact email address, or leave it blank.");
  if (delivery === "email" && !destinationEmail) {
    errors.push("Email delivery needs the destination email address the transcript will go to.");
  }
  if ((delivery === "courier" || delivery === "institution") && !destinationName) {
    errors.push("Name the institution or recipient the transcript is going to.");
  }
  if (delivery === "courier" && !destinationAddress) {
    errors.push("Courier delivery needs the destination address.");
  }
  if (kind === "university" && !destinationName) {
    errors.push("Name the university this transcript is for.");
  }
  if (input.dueDate && !isDate(input.dueDate)) errors.push("Choose a valid due date, or leave it blank.");
  const request: TranscriptRequest = {
    kind,
    copies: Number.isInteger(copies) ? Math.min(10, Math.max(1, copies)) : 1,
    delivery,
    destinationName,
    destinationEmail: validEmail(destinationEmail) ? destinationEmail : null,
    destinationAddress,
    purpose: clean(input.purpose, 500),
    contactEmail: validEmail(contactEmail) ? contactEmail : null,
    contactPhone: clean(input.contactPhone, 48),
    feePerCopyNgn: Math.round(Math.max(0, feePerCopyNgn || 0)),
    totalFeeNgn: 0,
    dueDate: isDate(input.dueDate) ? input.dueDate : null,
    notes: clean(input.notes, 1000),
  };
  request.totalFeeNgn = request.copies * request.feePerCopyNgn;
  return { ok: errors.length === 0, errors, request };
}

/** Stable reference, for example TRN-2026-ADM001-AB12CD. */
export function transcriptReference(input: { year: number; admissionNo: string; requestId: string }) {
  const admission = String(input.admissionNo ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12) || "ALUMNUS";
  const suffix = String(input.requestId ?? "").replace(/[^a-zA-Z0-9]/g, "").slice(0, 6).toUpperCase() || "NEW";
  return `TRN-${input.year}-${admission}-${suffix}`;
}

export type TranscriptState = {
  status: TranscriptStatus;
  identityVerified?: boolean | null;
  feeClearance?: boolean | null;
  clearanceWaiverReason?: string | null;
  certificateReady?: boolean | null;
  paymentStatus?: TranscriptPayment | null;
  totalFeeNgn?: number | null;
  delivery?: TranscriptDelivery | null;
  destinationName?: string | null;
  destinationEmail?: string | null;
  destinationAddress?: string | null;
};

const NEXT: Record<TranscriptStatus, TranscriptStatus[]> = {
  requested: ["under_review", "awaiting_clearance", "approved", "rejected", "cancelled"],
  under_review: ["awaiting_clearance", "approved", "rejected", "cancelled"],
  awaiting_clearance: ["under_review", "approved", "rejected", "cancelled"],
  approved: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["dispatched", "cancelled"],
  dispatched: ["delivered"],
  delivered: [],
  rejected: [],
  cancelled: [],
};

export const transcriptNextStatuses = (status: TranscriptStatus) => [...NEXT[status]];

export const transcriptIsOpen = (status: TranscriptStatus) =>
  !["delivered", "rejected", "cancelled"].includes(status);

/**
 * Status transition gate. Approval needs verified identity and clearance:
 * fee clearance recorded, a waiver reason, or a certificate already
 * released. Dispatch needs a ready transcript, fee paid or waived, and a
 * destination for the chosen delivery route. Rejection and cancellation
 * need a reason. Terminal states never move again.
 */
export function transcriptTransition(input: {
  current: TranscriptState;
  next: TranscriptStatus;
  reason?: string | null;
  trackingReference?: string | null;
}) {
  const { current, next } = input;
  const fail = (note: string) => ({ ok: false, status: current.status, note });
  if (next === current.status) return { ok: true, status: next, note: "Status unchanged." };
  if (!NEXT[current.status].includes(next)) {
    return fail(`A ${current.status.replace(/_/g, " ")} transcript cannot move to ${next.replace(/_/g, " ")}.`);
  }
  if ((next === "rejected" || next === "cancelled") && !clean(input.reason, 500)) {
    return fail("Record the reason before rejecting or cancelling this request.");
  }
  if (next === "approved") {
    if (!current.identityVerified) {
      return fail("Verify the alumnus identity before approving. Tick identity verified once documents are checked.");
    }
    const cleared = current.feeClearance === true
      || Boolean(clean(current.clearanceWaiverReason, 500))
      || current.certificateReady === true;
    if (!cleared) {
      return fail("Clearance is not recorded. Confirm fees are cleared, record a waiver reason, or release the certificate first.");
    }
  }
  if (next === "dispatched") {
    const fee = Number(current.totalFeeNgn) || 0;
    if (fee > 0 && current.paymentStatus !== "paid" && current.paymentStatus !== "waived") {
      return fail(`The transcript fee of NGN ${fee.toLocaleString("en-NG")} is not marked paid or waived, so it cannot dispatch yet.`);
    }
    if (current.delivery === "email" && !current.destinationEmail) {
      return fail("Email dispatch needs the destination email address.");
    }
    if (current.delivery === "courier" && (!current.destinationName || !current.destinationAddress)) {
      return fail("Courier dispatch needs the recipient name and destination address.");
    }
    if (current.delivery === "institution" && !current.destinationName) {
      return fail("Name the receiving institution before dispatch.");
    }
    if (current.delivery === "courier" && !clean(input.trackingReference, 160)) {
      return fail("Add the courier tracking reference before marking dispatched.");
    }
  }
  const notes: Record<string, string> = {
    under_review: "Request is under review.",
    awaiting_clearance: "Waiting on clearance before approval.",
    approved: "Approved. Identity and clearance are recorded.",
    preparing: "Transcript is being prepared from school records.",
    ready: "Transcript is ready. Dispatch or pickup can go ahead once the fee is settled.",
    dispatched: "Dispatched. Keep the tracking reference with this request.",
    delivered: "Delivered and closed.",
    rejected: "Request rejected with reason recorded.",
    cancelled: "Request cancelled with reason recorded.",
  };
  return { ok: true, status: next, note: notes[next] ?? "Status updated." };
}

export type TranscriptRowLike = TranscriptState & {
  dueDate?: string | null;
  createdAt?: string | null;
};

export function transcriptSummary(rows: TranscriptRowLike[], today: string) {
  const byStatus = (status: TranscriptStatus) => rows.filter(row => row.status === status).length;
  const open = rows.filter(row => transcriptIsOpen(row.status));
  const overdue = open.filter(row => row.dueDate && row.dueDate < today).length;
  // Fee totals are records for the office. Paid here means marked paid by
  // staff; nothing is collected or posted to the ledger by this module.
  const feesExpectedNgn = rows
    .filter(row => row.status !== "rejected" && row.status !== "cancelled")
    .reduce((sum, row) => sum + (Number(row.totalFeeNgn) || 0), 0);
  const feesPaidNgn = rows
    .filter(row => row.paymentStatus === "paid")
    .reduce((sum, row) => sum + (Number(row.totalFeeNgn) || 0), 0);
  return {
    total: rows.length,
    open: open.length,
    requested: byStatus("requested"),
    underReview: byStatus("under_review"),
    awaitingClearance: byStatus("awaiting_clearance"),
    approved: byStatus("approved"),
    preparing: byStatus("preparing"),
    ready: byStatus("ready"),
    dispatched: byStatus("dispatched"),
    delivered: byStatus("delivered"),
    rejected: byStatus("rejected"),
    cancelled: byStatus("cancelled"),
    overdue,
    feesExpectedNgn,
    feesPaidNgn,
    note: !rows.length
      ? "No transcript requests yet. Log a request for an alumnus and track it to delivery."
      : "Approval needs verified identity and clearance. Fees are office records only, nothing is collected or posted here, and dispatch messages are manual.",
  };
}

export function transcriptDispatchMessage(input: {
  schoolName?: string | null;
  alumnusName: string;
  reference: string;
  status: TranscriptStatus;
  delivery: TranscriptDelivery;
  destinationName?: string | null;
  trackingReference?: string | null;
}) {
  const school = input.schoolName ? ` from ${input.schoolName}` : "";
  if (input.status === "ready" && input.delivery === "pickup") {
    return `Hello ${input.alumnusName}, your transcript${school} is ready for pickup. Reference ${input.reference}. Please bring a valid ID.`;
  }
  if (input.status === "dispatched") {
    const where = input.destinationName ? ` to ${input.destinationName}` : "";
    const tracking = input.trackingReference ? ` Tracking reference ${input.trackingReference}.` : "";
    return `Hello ${input.alumnusName}, your transcript${school} has been dispatched${where}. Reference ${input.reference}.${tracking}`;
  }
  if (input.status === "delivered") {
    return `Hello ${input.alumnusName}, your transcript${school} is marked delivered. Reference ${input.reference}. Tell us if anything is wrong.`;
  }
  return `Hello ${input.alumnusName}, your transcript request${school} is ${input.status.replace(/_/g, " ")}. Reference ${input.reference}. We will update you as it moves.`;
}

const csvCell = (value: unknown) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export type TranscriptCsvRow = {
  reference: string;
  name: string;
  admissionNo: string;
  graduationYear: number | null;
  kind: TranscriptKind;
  copies: number;
  delivery: TranscriptDelivery;
  destinationName?: string | null;
  status: TranscriptStatus;
  paymentStatus?: TranscriptPayment | null;
  totalFeeNgn: number;
  dueDate?: string | null;
  trackingReference?: string | null;
  createdAt?: string | null;
};

export function transcriptCsv(rows: TranscriptCsvRow[]) {
  const header = ["Reference", "Name", "Admission no", "Graduation year", "Type", "Copies", "Delivery", "Destination", "Status", "Payment", "Total fee NGN", "Due date", "Tracking reference", "Requested"];
  const lines = rows.map(row => [
    row.reference, row.name, row.admissionNo, row.graduationYear ?? "", row.kind, row.copies,
    row.delivery, row.destinationName ?? "", row.status, row.paymentStatus ?? "unpaid",
    row.totalFeeNgn, row.dueDate ?? "", row.trackingReference ?? "", row.createdAt ?? "",
  ].map(csvCell).join(","));
  return [header.join(","), ...lines].join("\n");
}
