import type { OfflineItem } from "./allFeaturesCore";

// Offline score and attendance sync, Phase 2.
// Capture happens on the device when there is no connection. Items stay in
// the existing offline queue until the school is back online, then they are
// sent through the normal bulk mutations, so every server rule still applies:
// enrolment checks, assessment maximum, published results lock, audit events.
// Nothing here sends messages or posts money.

export type AttendancePayload = {
  schoolId: number;
  classId: number;
  attendanceDate: string;
  rows: { studentId: number; status: "present" | "late" | "absent" | "excused"; note?: string }[];
};

export type ScorePayload = {
  schoolId: number;
  assessmentId: number;
  rows: { studentId: number; score: number; comment?: string }[];
};

export function attendanceEntityKey(classId: number, attendanceDate: string) {
  return `attendance:class-${classId}:${attendanceDate}`;
}

export function scoreEntityKey(assessmentId: number, studentId: number) {
  return `score:assessment-${assessmentId}:student-${studentId}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function readAttendancePayload(item: OfflineItem): AttendancePayload | null {
  if (item.kind !== "attendance" || !isRecord(item.payload)) return null;
  const p = item.payload as Partial<AttendancePayload>;
  if (!Number.isInteger(p.schoolId) || !Number.isInteger(p.classId)) return null;
  if (typeof p.attendanceDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(p.attendanceDate)) return null;
  if (!Array.isArray(p.rows) || p.rows.length === 0 || p.rows.length > 200) return null;
  const rows = p.rows.filter(
    row => Number.isInteger(row?.studentId) && (["present", "late", "absent", "excused"] as string[]).includes(row?.status as string)
  );
  if (rows.length !== p.rows.length) return null;
  return { schoolId: p.schoolId!, classId: p.classId!, attendanceDate: p.attendanceDate, rows };
}

export function readScorePayload(item: OfflineItem): ScorePayload | null {
  if (item.kind !== "score" || !isRecord(item.payload)) return null;
  const p = item.payload as Partial<ScorePayload>;
  if (!Number.isInteger(p.schoolId) || !Number.isInteger(p.assessmentId)) return null;
  if (!Array.isArray(p.rows) || p.rows.length === 0 || p.rows.length > 200) return null;
  const rows = p.rows.filter(
    row => Number.isInteger(row?.studentId) && typeof row?.score === "number" && Number.isFinite(row.score) && row.score >= 0
  );
  if (rows.length !== p.rows.length) return null;
  return { schoolId: p.schoolId!, assessmentId: p.assessmentId!, rows };
}

export type SyncBatch =
  | { kind: "attendance"; itemKeys: string[]; payload: AttendancePayload; label: string }
  | { kind: "score"; itemKeys: string[]; payload: ScorePayload; label: string };

// Group queued items into sendable batches. Conflict items are held back for
// a human choice and never sent silently. Score items for one assessment
// merge into one batch, latest entry per pupil wins inside the batch.
export function planSyncBatches(queue: OfflineItem[], schoolId: number): SyncBatch[] {
  const batches: SyncBatch[] = [];
  const scoreGroups = new Map<number, { itemKeys: string[]; rows: Map<number, ScorePayload["rows"][number]> }>();

  for (const item of queue) {
    if (item.status === "conflict") continue;
    const attendance = readAttendancePayload(item);
    if (attendance && attendance.schoolId === schoolId) {
      batches.push({
        kind: "attendance",
        itemKeys: [item.idempotencyKey],
        payload: attendance,
        label: `Class register ${attendance.attendanceDate}, ${attendance.rows.length} pupils`,
      });
      continue;
    }
    const score = readScorePayload(item);
    if (score && score.schoolId === schoolId) {
      const group = scoreGroups.get(score.assessmentId) ?? { itemKeys: [] as string[], rows: new Map<number, ScorePayload["rows"][number]>() };
      group.itemKeys.push(item.idempotencyKey);
      for (const row of score.rows) group.rows.set(row.studentId, row);
      scoreGroups.set(score.assessmentId, group);
    }
  }

  scoreGroups.forEach((group, assessmentId) => {
    const rows = Array.from(group.rows.values());
    batches.push({
      kind: "score",
      itemKeys: group.itemKeys,
      payload: { schoolId, assessmentId, rows },
      label: `Scores for assessment ${assessmentId}, ${rows.length} pupils`,
    });
  });
  return batches;
}

export function summariseOfflineQueue(queue: OfflineItem[], schoolId: number) {
  const mine = queue.filter(item => {
    const payload = readAttendancePayload(item) ?? readScorePayload(item);
    return payload?.schoolId === schoolId;
  });
  const conflicts = mine.filter(item => item.status === "conflict");
  const batches = planSyncBatches(queue, schoolId);
  const pupilsWaiting = batches.reduce((sum, batch) => sum + batch.payload.rows.length, 0);
  const oldest = mine.length ? mine.map(item => item.queuedAt).sort()[0] : null;
  return {
    items: mine.length,
    conflicts: conflicts.length,
    batches: batches.length,
    pupilsWaiting,
    oldestQueuedAt: oldest,
    readyToSync: batches.length > 0,
  };
}

// A conflict means the same register or pupil score was captured twice with
// different values while offline. The teacher picks which capture stands.
export function resolveOfflineConflict(queue: OfflineItem[], entityKey: string, keep: "newest" | "oldest") {
  const related = queue.filter(item => item.entityKey === entityKey);
  if (related.length < 2) return queue;
  const sorted = [...related].sort((a, b) => a.queuedAt.localeCompare(b.queuedAt));
  const winner = keep === "newest" ? sorted[sorted.length - 1] : sorted[0];
  return queue
    .filter(item => item.entityKey !== entityKey || item.idempotencyKey === winner.idempotencyKey)
    .map(item => (item.idempotencyKey === winner.idempotencyKey ? { ...item, status: "queued" as const } : item));
}

export function removeSyncedItems(queue: OfflineItem[], itemKeys: string[]) {
  const done = new Set(itemKeys);
  return queue.filter(item => !done.has(item.idempotencyKey));
}

export function discardOfflineItem(queue: OfflineItem[], idempotencyKey: string) {
  return queue.filter(item => item.idempotencyKey !== idempotencyKey);
}

// Gentle retry spacing for flaky connections. Capped, never a hammer.
export function syncRetryDelayMs(attempt: number) {
  const steps = [0, 5000, 15000, 30000, 60000, 120000];
  return steps[Math.min(Math.max(attempt, 0), steps.length - 1)];
}

export function describeOfflineItem(item: OfflineItem) {
  const attendance = readAttendancePayload(item);
  if (attendance) return `Class register ${attendance.attendanceDate}, ${attendance.rows.length} pupils`;
  const score = readScorePayload(item);
  if (score) return `Score entry, assessment ${score.assessmentId}, ${score.rows.length} pupils`;
  return "Saved item needs review before it can sync";
}
