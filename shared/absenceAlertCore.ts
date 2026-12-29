// Absence alert before 9am, manual first. Pure rules only: an alert is
// queued into the parent WhatsApp desk, a person opens WhatsApp and sends,
// then marks it sent. Nothing here sends anything automatically.
import { normalizeWhatsappPhone, type ConsentState } from "./whatsappDeskCore";

export const ABSENCE_ALERT_TARGET = "09:00";

/** Calendar date in Lagos, so early morning register work never lands on yesterday. */
export function lagosDateKey(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

export function lagosMinutes(now: Date = new Date()): number {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(now);
  const hour = Number(parts.find(p => p.type === "hour")?.value ?? 0) % 24;
  const minute = Number(parts.find(p => p.type === "minute")?.value ?? 0);
  return hour * 60 + minute;
}

/** Where the school stands against the 9am absence alert target, Lagos time. */
export function absenceAlertWindow(now: Date = new Date()) {
  const minutes = lagosMinutes(now);
  const target = 9 * 60;
  return {
    date: lagosDateKey(now),
    timeLabel: `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`,
    target: ABSENCE_ALERT_TARGET,
    beforeNine: minutes < target,
    minutesToNine: target - minutes,
  };
}

export function absenceDateLabel(dateKey: string): string {
  const date = new Date(`${dateKey}T12:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Lagos", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
}

/** Exact message a parent receives. Names the pupil, class, date and school. */
export function renderAbsenceAlert(input: { guardianFirstName: string; studentName: string; className?: string | null; schoolName: string; dateKey: string; isToday: boolean }) {
  const when = input.isToday ? `today, ${absenceDateLabel(input.dateKey)}` : `on ${absenceDateLabel(input.dateKey)}`;
  const klass = input.className?.trim() ? ` (${input.className.trim()})` : "";
  return `Hello ${input.guardianFirstName}, ${input.studentName}${klass} was marked absent ${when} at ${input.schoolName}. Please reply to confirm ${input.studentName.split(" ")[0]} is safe, or tell us if ${input.studentName.split(" ")[0]} will come in late. Thank you.`;
}

/** One alert per guardian, per pupil, per day. Siblings each get their own. */
export function absenceAlertKey(input: { guardianId: number; studentId: number; dateKey: string }) {
  return `${input.guardianId}:${input.studentId}:${input.dateKey}`;
}

export type AbsenceSkipReason = "no_guardian" | "opted_out" | "no_consent" | "no_valid_phone" | "already_queued" | "already_sent";
export function absenceQueueDecision(input: { hasGuardian: boolean; consent: ConsentState; phone: string | null | undefined; existingStatus: string | null | undefined }): { queue: true } | { queue: false; reason: AbsenceSkipReason } {
  if (!input.hasGuardian) return { queue: false, reason: "no_guardian" };
  if (input.existingStatus === "sent_manual") return { queue: false, reason: "already_sent" };
  if (input.existingStatus === "queued") return { queue: false, reason: "already_queued" };
  if (input.consent === "opted_out") return { queue: false, reason: "opted_out" };
  if (input.consent !== "consented") return { queue: false, reason: "no_consent" };
  if (!normalizeWhatsappPhone(input.phone)) return { queue: false, reason: "no_valid_phone" };
  return { queue: true };
}

export type RegisterStatus = "present" | "late" | "absent" | "excused";
/** Register completeness for one day, so staff see unmarked pupils before alerting. */
export function registerSummary(input: { enrolledStudentIds: number[]; records: { studentId: number; status: RegisterStatus }[] }) {
  const enrolled = new Set(input.enrolledStudentIds);
  const byStudent = new Map<number, RegisterStatus>();
  for (const record of input.records) if (enrolled.has(record.studentId)) byStudent.set(record.studentId, record.status);
  const count = (status: RegisterStatus) => Array.from(byStudent.values()).filter(s => s === status).length;
  const marked = byStudent.size;
  return {
    enrolled: enrolled.size,
    marked,
    unmarked: enrolled.size - marked,
    present: count("present"),
    late: count("late"),
    absent: count("absent"),
    excused: count("excused"),
    complete: enrolled.size > 0 && marked >= enrolled.size,
  };
}

/** Classes whose register is not fully marked yet, worst gap first. */
export function classRegisterGaps(input: { classes: { classId: number; className: string; studentIds: number[] }[]; records: { studentId: number; status: RegisterStatus }[] }) {
  const marked = new Set(input.records.map(r => r.studentId));
  return input.classes
    .map(c => ({ classId: c.classId, className: c.className, enrolled: c.studentIds.length, marked: c.studentIds.filter(id => marked.has(id)).length, unmarked: c.studentIds.filter(id => !marked.has(id)).length }))
    .filter(c => c.unmarked > 0)
    .sort((a, b) => b.unmarked - a.unmarked || a.className.localeCompare(b.className));
}
