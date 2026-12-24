import { describe, expect, it } from "vitest";
import { loadOfflineQueue, queueOfflineItem, saveOfflineQueue } from "./offlineQueue";

function fakeStorage() {
  const map = new Map<string, string>();
  return { getItem: (k: string) => map.get(k) ?? null, setItem: (k: string, v: string) => { map.set(k, v); } };
}
describe("offline queue persistence", () => {
  it("survives restart through storage and ignores duplicates", () => {
    const storage = fakeStorage();
    const first = queueOfflineItem([], { kind: "attendance", entityKey: "class-3", payload: { status: "present" } });
    saveOfflineQueue(first.queue, storage);
    const restored = loadOfflineQueue(storage);
    expect(restored).toHaveLength(1);
    expect(restored[0].kind).toBe("attendance");
    const dupe = queueOfflineItem(restored, { kind: "attendance", entityKey: "class-3", payload: { status: "present" } });
    expect(dupe.outcome).toBe("duplicate_ignored");
    expect(dupe.queue).toHaveLength(1);
  });
  it("flags conflicting offline edits for review", () => {
    const first = queueOfflineItem([], { kind: "score", entityKey: "assessment-9-student-2", payload: { score: 70 } });
    const second = queueOfflineItem(first.queue, { kind: "score", entityKey: "assessment-9-student-2", payload: { score: 40 } });
    expect(second.outcome).toBe("conflict_flagged");
    expect(second.queue[1].status).toBe("conflict");
  });
});
