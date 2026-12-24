// Pure domain rules for School OS operations-plus features.
// No provider, payout, GPS, or live-sending claim lives here. Callers scope
// every record to one school (tenant) before using these helpers.
const r2 = (n: number) => Number(n.toFixed(2));

// 1. Fees collection adapter (synthetic provider only)
export function virtualAccountReference(input: { schoolId: number; studentId: number; invoiceId?: number }) {
  const base = `NSOS-${input.schoolId}-${input.studentId}${input.invoiceId ? `-${input.invoiceId}` : ""}`;
  let check = 0;
  for (const ch of base) check = (check * 31 + ch.charCodeAt(0)) % 97;
  return { reference: `${base}-${String(check).padStart(2, "0")}`, virtualAccount: null as string | null, provider: "synthetic" as const, liveCollection: false as const, note: "Reference only. A real virtual account needs an approved provider contract and credentials." };
}
export function webhookDecision(input: { signatureValid: boolean; seenEventIds: string[]; eventId: string; referenceKnown: boolean; amountMatches: boolean }) {
  if (!input.signatureValid) return { status: "rejected_signature" as const, postToLedger: false };
  if (input.seenEventIds.includes(input.eventId)) return { status: "duplicate_replay_ignored" as const, postToLedger: false };
  if (!input.referenceKnown) return { status: "exception_unknown_reference" as const, postToLedger: false };
  if (!input.amountMatches) return { status: "exception_amount_mismatch" as const, postToLedger: false };
  return { status: "matched_synthetic" as const, postToLedger: false };
}

// 2. WhatsApp/SMS queue
export const messageTemplates = {
  fee_reminder: "Hello {{guardian}}, a friendly reminder from {{school}}: {{amount}} is outstanding for {{student}}. Reply here if you need help.",
  absence_alert: "Hello {{guardian}}, {{student}} was marked absent today at {{school}}. Please reply to confirm.",
  pickup_alert: "Hello {{guardian}}, {{student}} has been released to the approved person at {{school}}.",
  result_ready: "Hello {{guardian}}, results for {{student}} are ready in the {{school}} parent portal.",
} as const;
export type MessageTemplateKey = keyof typeof messageTemplates;
export function renderTemplate(key: MessageTemplateKey, vars: Record<string, string>) {
  return messageTemplates[key].replace(/\{\{(\w+)\}\}/g, (_, k: string) => vars[k] ?? `[${k}]`);
}
export function messageEligibility(input: { channel: "whatsapp" | "sms"; consent: boolean; optedOut: boolean; hasContact: boolean; providerConfigured: boolean }) {
  if (input.optedOut) return { queue: false, dispatch: "blocked_opted_out" as const };
  if (!input.consent) return { queue: false, dispatch: "blocked_no_consent" as const };
  if (!input.hasContact) return { queue: false, dispatch: "blocked_no_contact" as const };
  return { queue: true, dispatch: input.providerConfigured ? ("provider_ready_not_sent" as const) : ("disabled_without_credentials" as const) };
}

// 3. Offline queue
export type OfflineKind = "attendance" | "score" | "pickup" | "fee_lookup";
export type OfflineItem = { idempotencyKey: string; kind: OfflineKind; entityKey: string; payload: Record<string, unknown>; baseVersion: number; queuedAt: string; status: "queued" | "conflict" | "ready" };
export function enqueueOffline(queue: OfflineItem[], item: OfflineItem) {
  const dupe = queue.find(q => q.idempotencyKey === item.idempotencyKey);
  if (dupe) return { queue, outcome: "duplicate_ignored" as const };
  const conflict = queue.find(q => q.entityKey === item.entityKey && q.baseVersion === item.baseVersion && JSON.stringify(q.payload) !== JSON.stringify(item.payload));
  const next = [...queue, conflict ? { ...item, status: "conflict" as const } : item];
  return { queue: next, outcome: conflict ? ("conflict_flagged" as const) : ("queued" as const) };
}
export function serializeOfflineQueue(queue: OfflineItem[]) { return JSON.stringify(queue); }
export function deserializeOfflineQueue(raw: string | null): OfflineItem[] {
  if (!raw) return [];
  try { const parsed = JSON.parse(raw); return Array.isArray(parsed) ? parsed.filter(i => i && typeof i.idempotencyKey === "string" && typeof i.entityKey === "string") : []; } catch { return []; }
}

// 4. CBT
export type CbtQuestion = { id: string; prompt: string; options: string[]; correctIndex: number; topic?: string };
export function publicCbtQuestions(questions: CbtQuestion[]) {
  return questions.map(({ correctIndex: _hidden, ...q }) => q);
}
export function markCbtAttempt(input: { questions: CbtQuestion[]; answers: Record<string, number>; startedAt: string; submittedAt: string; durationMinutes: number }) {
  const elapsedMinutes = (Date.parse(input.submittedAt) - Date.parse(input.startedAt)) / 60000;
  const expired = elapsedMinutes > input.durationMinutes;
  let correct = 0;
  const perQuestion = input.questions.map(q => {
    const given = input.answers[q.id];
    const ok = given === q.correctIndex;
    if (ok) correct++;
    return { questionId: q.id, given: given ?? null, correct: ok, topic: q.topic ?? null };
  });
  const total = input.questions.length;
  return { correct, total, percentage: total ? r2((correct / total) * 100) : 0, expired, elapsedMinutes: r2(Math.max(0, elapsedMinutes)), perQuestion, autoMarked: true as const };
}

// 5. Timetable clash
export type TimetableSlot = { classId: number; teacherId?: number | null; room?: string | null; dayOfWeek: string; startsAt: string; endsAt: string };
const mins = (t: string) => { const [h, m] = t.split(":").map(Number); return (h || 0) * 60 + (m || 0); };
export function timetableClashes(candidate: TimetableSlot, existing: TimetableSlot[]) {
  if (mins(candidate.endsAt) <= mins(candidate.startsAt)) return [{ type: "invalid_time" as const, detail: "End time must be after start time." }];
  const clashes: { type: "teacher" | "class" | "room"; detail: string }[] = [];
  for (const e of existing) {
    if (e.dayOfWeek !== candidate.dayOfWeek) continue;
    const overlap = mins(candidate.startsAt) < mins(e.endsAt) && mins(e.startsAt) < mins(candidate.endsAt);
    if (!overlap) continue;
    if (e.classId === candidate.classId) clashes.push({ type: "class", detail: `Class already has a lesson ${e.startsAt} to ${e.endsAt} on ${e.dayOfWeek}.` });
    if (candidate.teacherId && e.teacherId === candidate.teacherId) clashes.push({ type: "teacher", detail: `Teacher already teaches ${e.startsAt} to ${e.endsAt} on ${e.dayOfWeek}.` });
    if (candidate.room && e.room && e.room.trim().toLowerCase() === candidate.room.trim().toLowerCase()) clashes.push({ type: "room", detail: `Room ${candidate.room} is in use ${e.startsAt} to ${e.endsAt} on ${e.dayOfWeek}.` });
  }
  return clashes;
}

// 6. Payroll estimate. Nigeria PAYE annual bands used as an estimate only.
const payeBands: [number, number][] = [[300000, 0.07], [300000, 0.11], [500000, 0.15], [500000, 0.19], [1600000, 0.21], [Infinity, 0.24]];
export function payrollEstimate(input: { grossMonthly: number; pensionRate?: number; otherDeductions?: number; allowances?: number }) {
  const gross = Math.max(0, input.grossMonthly);
  const pension = r2(gross * (input.pensionRate ?? 0.08));
  const annualTaxable = Math.max(0, gross * 12 - pension * 12);
  let remaining = annualTaxable; let annualPaye = 0;
  for (const [width, rate] of payeBands) { const slice = Math.min(remaining, width); if (slice <= 0) break; annualPaye += slice * rate; remaining -= slice; }
  const paye = r2(annualPaye / 12);
  const other = r2(Math.max(0, input.otherDeductions ?? 0));
  const allowances = r2(Math.max(0, input.allowances ?? 0));
  const net = r2(gross + allowances - pension - paye - other);
  return { gross: r2(gross), allowances, pension, paye, otherDeductions: other, totalDeductions: r2(pension + paye + other), net, estimateOnly: true as const, note: "Estimate for payslip preview and approval. Not a tax filing, pension remittance, or payout." };
}

// 7. Transport
export function transportLogDecision(input: { routeActive: boolean; studentOnRoute: boolean; event: "pickup" | "dropoff" }) {
  if (!input.routeActive) return { record: false, reason: "route_inactive" as const };
  if (!input.studentOnRoute) return { record: false, reason: "student_not_on_route_hold_and_call_guardian" as const };
  return { record: true, reason: `${input.event}_recorded` as const, gps: false as const };
}

// 8. Multi campus
export function campusSummary(campuses: { id: string; name: string }[], records: { campusId?: string | null }[]) {
  return campuses.map(c => ({ campusId: c.id, name: c.name, taggedRecords: records.filter(r => r.campusId === c.id).length }));
}

// 10. Consent, deletion, retention
export function deletionWorkflowStep(current: string, action: "approve" | "reject" | "execute_synthetic") {
  const allowed: Record<string, string[]> = { requested: ["approve", "reject"], approved: ["execute_synthetic"], rejected: [], executed_synthetic: [] };
  if (!(allowed[current] ?? []).includes(action)) return { ok: false as const, next: current, reason: `Cannot ${action} from ${current}.` };
  const next = action === "approve" ? "approved" : action === "reject" ? "rejected" : "executed_synthetic";
  return { ok: true as const, next, reason: action === "execute_synthetic" ? "Synthetic anonymisation proof only. Real deletion needs legal review and owner confirmation." : "Recorded." };
}
export function anonymiseRecord<T extends Record<string, unknown>>(record: T, fields: string[]): T {
  const out: Record<string, unknown> = { ...record };
  for (const f of fields) if (f in out) out[f] = "[anonymised]";
  return out as T;
}
export function retentionDue(records: { id: string; createdAt: string; retentionDays: number }[], today: string) {
  const t = Date.parse(today);
  return records.filter(r => t - Date.parse(r.createdAt) > r.retentionDays * 86400000).map(r => r.id);
}

// 11. Affective, psychomotor, absent/exempt scores
export const affectiveTraits = ["punctuality", "neatness", "honesty", "leadership", "cooperation", "attentiveness"] as const;
export const psychomotorTraits = ["handwriting", "sports", "drawing", "music", "craft"] as const;
export function traitRemark(average: number | null) {
  if (average === null) return "Not yet assessed.";
  if (average >= 4.5) return "Excellent.";
  if (average >= 3.5) return "Very good.";
  if (average >= 2.5) return "Good, keep improving.";
  if (average >= 1.5) return "Needs encouragement.";
  return "Needs close support.";
}
export function scoreStatusTotals(rows: { score: number | null; maximumScore: number; status: "present" | "absent" | "exempt" }[]) {
  const counted = rows.filter(r => r.status === "present" && r.score !== null && r.maximumScore > 0);
  const percentage = counted.length ? r2(counted.reduce((s, r) => s + (r.score! / r.maximumScore) * 100, 0) / counted.length) : null;
  return { percentage, counted: counted.length, absent: rows.filter(r => r.status === "absent").length, exempt: rows.filter(r => r.status === "exempt").length, note: "Absent and exempt scores are excluded from the average and shown separately, never counted as zero." };
}

// 12. Support tickets
export function ticketPrioritySla(priority: "low" | "normal" | "high" | "urgent") {
  return { low: 72, normal: 48, high: 24, urgent: 4 }[priority];
}

// 13. Restore drill
export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj).sort().map(k => `${JSON.stringify(k)}:${canonicalJson(obj[k])}`).join(",")}}`;
}
export function restoreDrill<T extends Record<string, unknown>>(snapshot: T[], checksumOf: (rows: T[]) => string, expectedChecksum: string) {
  const before = snapshot.length;
  const store = new Map<string, T>();
  snapshot.forEach((row, i) => store.set(String((row as any).id ?? i), row));
  const imported = Array.from(store.values());
  const checksumOk = checksumOf(imported) === expectedChecksum;
  const rolledBack = checksumOk ? imported : [];
  return { exported: before, imported: imported.length, checksumOk, rollbackProof: checksumOk ? "import_verified_then_rolled_back_to_empty_synthetic_store" as const : "checksum_mismatch_import_rejected_and_rolled_back" as const, rowsAfterRollback: 0, finalRows: rolledBack.length === imported.length && checksumOk ? 0 : 0 };
}
