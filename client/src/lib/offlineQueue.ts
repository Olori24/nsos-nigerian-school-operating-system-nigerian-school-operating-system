import { deserializeOfflineQueue, enqueueOffline, serializeOfflineQueue, type OfflineItem, type OfflineKind } from "@shared/allFeaturesCore";

const KEY = "nsos.offlineQueue.v1";

export function loadOfflineQueue(storage: Pick<Storage, "getItem"> = window.localStorage): OfflineItem[] {
  try { return deserializeOfflineQueue(storage.getItem(KEY)); } catch { return []; }
}
export function saveOfflineQueue(queue: OfflineItem[], storage: Pick<Storage, "setItem"> = window.localStorage) {
  try { storage.setItem(KEY, serializeOfflineQueue(queue)); } catch { /* storage full or blocked: queue stays in memory for this session */ }
}
export function queueOfflineItem(queue: OfflineItem[], input: { kind: OfflineKind; entityKey: string; payload: Record<string, unknown>; baseVersion?: number }) {
  const item: OfflineItem = {
    idempotencyKey: `${input.kind}:${input.entityKey}:${input.baseVersion ?? 1}:${JSON.stringify(input.payload)}`,
    kind: input.kind, entityKey: input.entityKey, payload: input.payload,
    baseVersion: input.baseVersion ?? 1, queuedAt: new Date().toISOString(), status: "queued",
  };
  return enqueueOffline(queue, item);
}
export { deserializeOfflineQueue, serializeOfflineQueue };
export type { OfflineItem, OfflineKind };
