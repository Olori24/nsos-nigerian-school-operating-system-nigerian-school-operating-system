// Pure, tenant-agnostic domain rules for the competitor-critical workflows.
// Callers must scope every row to one school before using these helpers.

const round2 = (n: number) => Number(n.toFixed(2));

export type AssessmentInput = {
  id: number; classId: number; subjectId: number; title: string;
  maximumScore: number; weight: number; assessmentType?: string;
};
export type ScoreInput = { assessmentId: number; studentId: number; score: number; comment?: string | null };

/** Weighted subject totals for ONE class only. Wrong-class assessments are excluded. */
export function weightedSubjectResults(input: {
  classId: number; assessments: AssessmentInput[]; scores: ScoreInput[]; studentId: number;
}) {
  const scoped = input.assessments.filter(a => a.classId === input.classId && a.maximumScore > 0 && a.weight > 0);
  const bySubject = new Map<number, { subjectId: number; weighted: number; weightTotal: number; entries: unknown[] }>();
  for (const a of scoped) {
    const s = input.scores.find(x => x.assessmentId === a.id && x.studentId === input.studentId);
    const pct = s ? round2((s.score / a.maximumScore) * 100) : null;
    const row = bySubject.get(a.subjectId) ?? { subjectId: a.subjectId, weighted: 0, weightTotal: 0, entries: [] };
    if (pct !== null) { row.weighted += pct * a.weight; row.weightTotal += a.weight; }
    row.entries.push({ assessmentId: a.id, title: a.title, type: a.assessmentType ?? null, score: s?.score ?? null, maximumScore: a.maximumScore, weight: a.weight, percentage: pct, comment: s?.comment ?? null });
    bySubject.set(a.subjectId, row);
  }
  const subjects = Array.from(bySubject.values()).map(r => ({
    subjectId: r.subjectId,
    total: r.weightTotal ? round2(r.weighted / r.weightTotal) : null,
    weightCovered: r.weightTotal,
    entries: r.entries,
  }));
  const totals = subjects.map(s => s.total).filter((t): t is number => t !== null);
  return { subjects, average: totals.length ? round2(totals.reduce((a, b) => a + b, 0) / totals.length) : null };
}

/** Competition ranking (1,2,2,4) over class averages. */
export function classPositions(rows: { studentId: number; average: number | null }[]) {
  const sorted = rows.filter(r => r.average !== null).sort((a, b) => (b.average! - a.average!));
  const out = new Map<number, number>();
  sorted.forEach((r, i) => {
    const prev = sorted[i - 1];
    out.set(r.studentId, prev && prev.average === r.average ? out.get(prev.studentId)! : i + 1);
  });
  return out;
}

export function cumulativeAverage(termAverages: (number | null)[]) {
  const vals = termAverages.filter((v): v is number => v !== null && Number.isFinite(v));
  return vals.length ? round2(vals.reduce((a, b) => a + b, 0) / vals.length) : null;
}

export function remarkFor(average: number | null) {
  if (average === null) return "No recorded scores yet.";
  if (average >= 80) return "Excellent progress. Keep it up.";
  if (average >= 70) return "Very good progress.";
  if (average >= 60) return "Good progress. More consistency will help.";
  if (average >= 50) return "Fair progress. Needs closer support.";
  if (average >= 40) return "Below expectation. Intervention recommended.";
  return "Urgent support and parent meeting recommended.";
}

export function validateBulkScores(input: { maximumScore: number; rows: { studentId: number; score: number }[]; enrolledStudentIds: number[] }) {
  const enrolled = new Set(input.enrolledStudentIds); const seen = new Set<number>(); const errors: string[] = [];
  for (const r of input.rows) {
    if (!enrolled.has(r.studentId)) errors.push(`Student ${r.studentId} is not enrolled in this class.`);
    if (seen.has(r.studentId)) errors.push(`Student ${r.studentId} appears more than once.`);
    seen.add(r.studentId);
    if (!Number.isFinite(r.score) || r.score < 0 || r.score > input.maximumScore) errors.push(`Score for student ${r.studentId} must be between 0 and ${input.maximumScore}.`);
  }
  return { ok: errors.length === 0, errors };
}

export type AttendanceStatus = "present" | "late" | "absent" | "excused";
export function attendanceSummary(rows: { studentId: number; status: AttendanceStatus }[]) {
  const by = new Map<number, Record<AttendanceStatus, number> & { total: number; presentRate: number }>();
  for (const r of rows) {
    const s = by.get(r.studentId) ?? { present: 0, late: 0, absent: 0, excused: 0, total: 0, presentRate: 0 };
    s[r.status]++; s.total++; by.set(r.studentId, s);
  }
  for (const s of Array.from(by.values())) s.presentRate = s.total ? round2(((s.present + s.late) / s.total) * 100) : 0;
  return by;
}
/** Absence queue: unexplained absent today, plus repeat absence in window. Manual parent contact, no fake sending. */
export function absenceQueue(rows: { studentId: number; status: AttendanceStatus; date: string }[], today: string) {
  const todayAbsent = rows.filter(r => r.date === today && r.status === "absent").map(r => r.studentId);
  const counts = new Map<number, number>();
  rows.filter(r => r.status === "absent").forEach(r => counts.set(r.studentId, (counts.get(r.studentId) ?? 0) + 1));
  return Array.from(new Set(todayAbsent)).map(studentId => ({ studentId, absentInWindow: counts.get(studentId) ?? 1, priority: (counts.get(studentId) ?? 1) >= 3 ? "high" as const : "normal" as const, action: "manual_parent_contact" as const }));
}

export type OpenInvoice = { id: number; studentId: number; total: number; amountPaid: number; dueDate?: string | null; status: string };
/** Allocate one family payment oldest-due first across sibling invoices. Never over-allocates. */
export function allocateFamilyPayment(invoices: OpenInvoice[], amount: number) {
  if (!(amount > 0)) throw new Error("Amount must be positive.");
  const open = invoices.filter(i => !["paid", "void", "draft"].includes(i.status) && i.total > i.amountPaid)
    .sort((a, b) => String(a.dueDate ?? "9999").localeCompare(String(b.dueDate ?? "9999")) || a.id - b.id);
  let remaining = round2(amount); const allocations: { invoiceId: number; studentId: number; amount: number; newPaid: number; settled: boolean }[] = [];
  for (const inv of open) {
    if (remaining <= 0) break;
    const due = round2(inv.total - inv.amountPaid); const take = round2(Math.min(due, remaining));
    allocations.push({ invoiceId: inv.id, studentId: inv.studentId, amount: take, newPaid: round2(inv.amountPaid + take), settled: take >= due });
    remaining = round2(remaining - take);
  }
  return { allocations, unallocated: remaining, exception: remaining > 0 ? "overpayment_or_unmatched" as const : null };
}

/** Manual bank-transfer reconciliation: exact reference+amount matches, everything else is an exception. */
export function reconcileTransfers(input: {
  transfers: { reference: string; amount: number }[];
  expected: { reference: string; invoiceId: number; amount: number }[];
}) {
  const seen = new Set<string>(); const matched: unknown[] = []; const exceptions: unknown[] = [];
  for (const t of input.transfers) {
    const ref = t.reference.trim().toUpperCase();
    if (!ref) { exceptions.push({ ...t, reason: "missing_reference" }); continue; }
    if (seen.has(ref)) { exceptions.push({ ...t, reason: "duplicate_reference" }); continue; }
    seen.add(ref);
    const exp = input.expected.filter(e => e.reference.trim().toUpperCase() === ref);
    if (exp.length !== 1) { exceptions.push({ ...t, reason: exp.length ? "ambiguous_reference" : "unknown_reference" }); continue; }
    if (Math.abs(exp[0].amount - t.amount) > 0.009) { exceptions.push({ ...t, reason: "amount_mismatch", invoiceId: exp[0].invoiceId, expectedAmount: exp[0].amount }); continue; }
    matched.push({ reference: ref, amount: t.amount, invoiceId: exp[0].invoiceId });
  }
  return { matched, exceptions };
}

export function arrearsAgeing(invoices: OpenInvoice[], today: string) {
  const buckets = { current: 0, days1to30: 0, days31to60: 0, over60: 0 };
  const t = Date.parse(today);
  for (const i of invoices) {
    const due = round2(i.total - i.amountPaid); if (due <= 0 || ["paid", "void", "draft"].includes(i.status)) continue;
    const days = i.dueDate ? Math.floor((t - Date.parse(i.dueDate)) / 86400000) : 0;
    if (days <= 0) buckets.current += due; else if (days <= 30) buckets.days1to30 += due; else if (days <= 60) buckets.days31to60 += due; else buckets.over60 += due;
  }
  return Object.fromEntries(Object.entries(buckets).map(([k, v]) => [k, round2(v)]));
}

/** Authorised pickup check. Code compared in constant-ish way; caller stores only hashes. */
export function pickupDecision(input: {
  studentId: number; approved: { studentId: number; personName: string; codeHash: string; active: boolean }[];
  presentedCodeHash: string; guardianApprovedChange?: boolean;
}) {
  const match = input.approved.find(p => p.studentId === input.studentId && p.active && p.codeHash === input.presentedCodeHash);
  if (match) return { release: true, personName: match.personName, reason: "approved_register" as const };
  if (input.guardianApprovedChange) return { release: true, personName: null, reason: "guardian_approved_change" as const };
  return { release: false, personName: null, reason: "not_authorised_hold_and_call_guardian" as const };
}

export function admissionsFunnel(rows: { status: string; submittedAt?: string | null }[]) {
  const stages = ["submitted", "under_review", "waitlisted", "offered", "accepted", "enrolled", "declined"];
  const counts = Object.fromEntries(stages.map(s => [s, rows.filter(r => r.status === s).length]));
  const total = rows.length;
  return { total, counts, conversionToEnrolled: total ? round2((counts.enrolled / total) * 100) : 0 };
}

/** Proprietor morning decision list from already-trusted aggregates. No AI prediction claim. */
export function morningIntelligence(input: {
  collectionRate: number; arrearsOver30: number; absentToday: number; repeatAbsence: number;
  pickupExceptions: number; parentQueueOpen: number; admissionsAwaitingReview: number;
}) {
  const decisions: { priority: "high" | "normal"; text: string }[] = [];
  if (input.collectionRate < 70) decisions.push({ priority: "high", text: `Fee collection is ${input.collectionRate}% of invoiced. Review arrears ageing and promise dates today.` });
  if (input.arrearsOver30 > 0) decisions.push({ priority: "high", text: `Arrears over 30 days total ${input.arrearsOver30}. Assign each family a named follow-up owner.` });
  if (input.repeatAbsence > 0) decisions.push({ priority: "high", text: `${input.repeatAbsence} pupils have repeat absence. Call guardians today, do not rely on class groups.` });
  if (input.absentToday > 0) decisions.push({ priority: "normal", text: `${input.absentToday} pupils absent today. Confirm unexplained absence before midday.` });
  if (input.pickupExceptions > 0) decisions.push({ priority: "high", text: `${input.pickupExceptions} pickup exceptions need guardian confirmation before release.` });
  if (input.parentQueueOpen > 0) decisions.push({ priority: "normal", text: `${input.parentQueueOpen} private parent messages are queued for manual sending.` });
  if (input.admissionsAwaitingReview > 0) decisions.push({ priority: "normal", text: `${input.admissionsAwaitingReview} admissions await review. Offers should carry an expiry date.` });
  return decisions;
}

/** Private parent desk queue item. Consent gates marketing; transactional needs verified guardian. Sending stays manual until provider proof. */
export function parentQueueEligibility(input: { guardianVerified: boolean; consentTransactional: boolean; consentMarketing: boolean; kind: "transactional" | "marketing"; optedOut: boolean }) {
  if (input.optedOut) return { queue: false, reason: "opted_out" as const };
  if (!input.guardianVerified) return { queue: false, reason: "guardian_not_verified" as const };
  if (input.kind === "marketing" && !input.consentMarketing) return { queue: false, reason: "no_marketing_consent" as const };
  if (input.kind === "transactional" && !input.consentTransactional) return { queue: false, reason: "no_transactional_consent" as const };
  return { queue: true, reason: "manual_send_required" as const };
}

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
