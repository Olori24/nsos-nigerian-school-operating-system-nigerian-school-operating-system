import { describe, expect, it } from "vitest";
import { enqueueOffline, type OfflineItem } from "../shared/allFeaturesCore";
import {
  attendanceEntityKey,
  planSyncBatches,
  readAttendancePayload,
  readScorePayload,
  removeSyncedItems,
  resolveOfflineConflict,
  scoreEntityKey,
  summariseOfflineQueue,
  syncRetryDelayMs,
} from "../shared/offlineSyncCore";

function attendanceItem(queuedAt: string, status: "present" | "absent" = "present"): OfflineItem {
  const payload = {
    schoolId: 7,
    classId: 3,
    attendanceDate: "2026-12-29",
    rows: [
      { studentId: 11, status },
      { studentId: 12, status: "late" as const },
    ],
  };
  return {
    idempotencyKey: `attendance:${queuedAt}:${status}`,
    kind: "attendance",
    entityKey: attendanceEntityKey(3, "2026-12-29"),
    payload,
    baseVersion: 1,
    queuedAt,
    status: "queued",
  };
}

function scoreItem(studentId: number, score: number, queuedAt = "2026-12-29T08:00:00.000Z"): OfflineItem {
  return {
    idempotencyKey: `score:${studentId}:${score}:${queuedAt}`,
    kind: "score",
    entityKey: scoreEntityKey(9, studentId),
    payload: { schoolId: 7, assessmentId: 9, rows: [{ studentId, score }] },
    baseVersion: 1,
    queuedAt,
    status: "queued",
  };
}

describe("offline score and attendance sync", () => {
  it("plans an attendance batch scoped to the school", () => {
    const batches = planSyncBatches([attendanceItem("2026-12-29T08:00:00.000Z")], 7);
    expect(batches).toHaveLength(1);
    expect(batches[0].kind).toBe("attendance");
    expect(planSyncBatches([attendanceItem("2026-12-29T08:00:00.000Z")], 8)).toHaveLength(0);
  });

  it("merges score captures for one assessment, latest per pupil wins", () => {
    const batches = planSyncBatches(
      [scoreItem(11, 40), scoreItem(12, 55), scoreItem(11, 70, "2026-12-29T09:00:00.000Z")],
      7
    );
    expect(batches).toHaveLength(1);
    expect(batches[0].payload.rows).toEqual([
      { studentId: 11, score: 70 },
      { studentId: 12, score: 55 },
    ]);
  });

  it("holds conflicts back from sync until a human chooses", () => {
    let queue: OfflineItem[] = [];
    queue = enqueueOffline(queue, attendanceItem("2026-12-29T08:00:00.000Z", "present")).queue;
    const second = enqueueOffline(queue, attendanceItem("2026-12-29T08:05:00.000Z", "absent"));
    expect(second.outcome).toBe("conflict_flagged");
    queue = second.queue;
    // First capture can sync, conflict capture is held.
    expect(planSyncBatches(queue, 7)).toHaveLength(1);
    const resolved = resolveOfflineConflict(queue, attendanceEntityKey(3, "2026-12-29"), "newest");
    expect(resolved).toHaveLength(1);
    expect(readAttendancePayload(resolved[0])?.rows[0].status).toBe("absent");
    expect(resolved[0].status).toBe("queued");
  });

  it("rejects malformed payloads instead of syncing them", () => {
    const bad = { ...attendanceItem("2026-12-29T08:00:00.000Z"), payload: { schoolId: 7, classId: 3, attendanceDate: "29/12/2026", rows: [] } };
    expect(readAttendancePayload(bad as OfflineItem)).toBeNull();
    const badScore = { ...scoreItem(11, -5) };
    expect(readScorePayload(badScore)).toBeNull();
    expect(planSyncBatches([bad as OfflineItem, badScore], 7)).toHaveLength(0);
  });

  it("summarises waiting work and removes synced items only", () => {
    const queue = [attendanceItem("2026-12-29T08:00:00.000Z"), scoreItem(11, 40)];
    const summary = summariseOfflineQueue(queue, 7);
    expect(summary.batches).toBe(2);
    expect(summary.pupilsWaiting).toBe(3);
    expect(summary.readyToSync).toBe(true);
    const remaining = removeSyncedItems(queue, [queue[0].idempotencyKey]);
    expect(remaining).toHaveLength(1);
    expect(remaining[0].kind).toBe("score");
  });

  it("spaces retries gently and caps the delay", () => {
    expect(syncRetryDelayMs(0)).toBe(0);
    expect(syncRetryDelayMs(2)).toBe(15000);
    expect(syncRetryDelayMs(99)).toBe(120000);
  });
});
