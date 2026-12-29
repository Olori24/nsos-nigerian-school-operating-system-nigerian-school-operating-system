import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CloudOff, RefreshCw, Trash2, TriangleAlert, Wifi } from "@/components/icons";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { loadOfflineQueue, saveOfflineQueue, type OfflineItem } from "@/lib/offlineQueue";
import {
  describeOfflineItem,
  discardOfflineItem,
  planSyncBatches,
  removeSyncedItems,
  resolveOfflineConflict,
  summariseOfflineQueue,
} from "../../../shared/offlineSyncCore";

const card = "rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6";
const btn = "min-h-11 rounded-xl bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const ghost = "min-h-11 rounded-xl border border-[#cfd8cf] bg-white px-3 py-2 text-xs font-bold text-[#40564a] disabled:opacity-50";

export function OfflineSyncCentre({ schoolId, onSynced }: { schoolId: number; onSynced?: () => void }) {
  const [queue, setQueue] = useState<OfflineItem[]>(() => loadOfflineQueue());
  const [online, setOnline] = useState(() => (typeof navigator === "undefined" ? true : navigator.onLine));
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [lastError, setLastError] = useState<string | null>(null);
  const syncingRef = useRef(false);

  const attendanceMut = trpc.nsos.attendance.bulkRecord.useMutation();
  const scoreMut = trpc.nsos.results.bulkEnterScores.useMutation();

  const persist = useCallback((next: OfflineItem[]) => {
    setQueue(next);
    saveOfflineQueue(next);
  }, []);

  const summary = useMemo(() => summariseOfflineQueue(queue, schoolId), [queue, schoolId]);
  const mine = useMemo(
    () => queue.filter(item => (item.payload as { schoolId?: number })?.schoolId === schoolId),
    [queue, schoolId]
  );

  const syncNow = useCallback(async () => {
    if (syncingRef.current) return;
    const current = loadOfflineQueue();
    const batches = planSyncBatches(current, schoolId);
    if (!batches.length) return;
    syncingRef.current = true;
    setSyncing(true);
    setLastError(null);
    let working = current;
    let sent = 0;
    try {
      for (const batch of batches) {
        if (batch.kind === "attendance") {
          await attendanceMut.mutateAsync({
            schoolId,
            classId: batch.payload.classId,
            attendanceDate: batch.payload.attendanceDate,
            rows: batch.payload.rows,
          });
        } else {
          await scoreMut.mutateAsync({
            schoolId,
            assessmentId: batch.payload.assessmentId,
            rows: batch.payload.rows,
          });
        }
        working = removeSyncedItems(working, batch.itemKeys);
        persist(working);
        sent += 1;
      }
      setLastSyncedAt(new Date().toISOString());
      toast.success(`Offline work synced. ${sent} ${sent === 1 ? "batch" : "batches"} sent to School OS.`);
      onSynced?.();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Sync could not finish. Your saved work stays on this device.";
      setLastError(message);
      toast.error(message);
    } finally {
      syncingRef.current = false;
      setSyncing(false);
    }
    // Mutations are stable enough for this device queue flush.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId, persist, onSynced]);

  useEffect(() => {
    const goOnline = () => {
      setOnline(true);
      setQueue(loadOfflineQueue());
      void syncNow();
    };
    const goOffline = () => setOnline(false);
    const refresh = () => setQueue(loadOfflineQueue());
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    window.addEventListener("nsos-offline-queue-changed", refresh);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("nsos-offline-queue-changed", refresh);
    };
  }, [syncNow]);

  return (
    <section className={card} aria-label="Offline score and attendance sync">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex gap-3">
          <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${online ? "bg-[#eaf6ee] text-[#176145]" : "bg-[#fdf3e3] text-[#8a5a12]"}`}>
            {online ? <Wifi className="h-5 w-5" /> : <CloudOff className="h-5 w-5" />}
          </span>
          <div>
            <h3 className="font-bold text-[#17382e]">Offline sync for scores and attendance</h3>
            <p className="mt-1 max-w-xl text-xs leading-5 text-[#68776e]">
              {online
                ? "You are online. Saved registers and scores on this device can sync now."
                : "You are offline. Keep marking the register and entering scores. They save on this device and sync when connection returns."}
            </p>
          </div>
        </div>
        <button type="button" className={btn} disabled={!online || syncing || !summary.readyToSync} onClick={() => void syncNow()}>
          <span className="inline-flex items-center gap-2">
            <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Syncing" : "Sync now"}
          </span>
        </button>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-[#f7faf7] p-3">
          <p className="text-lg font-extrabold text-[#17382e]">{summary.batches}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#758079]">Batches waiting</p>
        </div>
        <div className="rounded-xl bg-[#f7faf7] p-3">
          <p className="text-lg font-extrabold text-[#17382e]">{summary.pupilsWaiting}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#758079]">Pupil records</p>
        </div>
        <div className="rounded-xl bg-[#f7faf7] p-3">
          <p className="text-lg font-extrabold text-[#17382e]">{summary.conflicts}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-[#758079]">Need a choice</p>
        </div>
      </div>

      {summary.items === 0 ? (
        <p className="mt-4 rounded-xl bg-[#eef6f0] p-3 text-xs leading-5 text-[#24533e]">
          Nothing waiting on this device. {lastSyncedAt ? `Last sync ${new Date(lastSyncedAt).toLocaleString("en-NG")}.` : "When connection drops, saved work will appear here."}
        </p>
      ) : (
        <ul className="mt-4 grid gap-2">
          {mine.map(item => (
            <li key={item.idempotencyKey} className={`rounded-xl border p-3 ${item.status === "conflict" ? "border-[#ecdfbd] bg-[#fdf8ea]" : "border-[#e4e9e4] bg-[#fbfcfa]"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold text-[#2d4439]">{describeOfflineItem(item)}</p>
                  <p className="mt-0.5 text-[11px] text-[#758079]">
                    Saved on this device {new Date(item.queuedAt).toLocaleString("en-NG")}
                    {item.status === "conflict" ? ". Captured twice with different values." : ". Waiting to sync."}
                  </p>
                </div>
                <button
                  type="button"
                  className={ghost}
                  aria-label="Discard saved item"
                  onClick={() => persist(discardOfflineItem(loadOfflineQueue(), item.idempotencyKey))}
                >
                  <span className="inline-flex items-center gap-1"><Trash2 className="h-3.5 w-3.5" />Discard</span>
                </button>
              </div>
              {item.status === "conflict" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button type="button" className={ghost} onClick={() => persist(resolveOfflineConflict(loadOfflineQueue(), item.entityKey, "newest"))}>
                    Keep newest capture
                  </button>
                  <button type="button" className={ghost} onClick={() => persist(resolveOfflineConflict(loadOfflineQueue(), item.entityKey, "oldest"))}>
                    Keep first capture
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {lastError && (
        <p className="mt-3 flex gap-2 rounded-xl bg-[#fdf3f1] p-3 text-xs leading-5 text-[#8c352d]">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
          {lastError} Nothing was lost. Fix the cause, then sync again.
        </p>
      )}
      <p className="mt-3 text-[11px] leading-5 text-[#758079]">
        Sync uses the same server checks as online entry. Published results stay locked, scores cannot pass the assessment maximum, and every synced batch is audit logged.
      </p>
    </section>
  );
}
