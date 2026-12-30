import { trpc } from "@/lib/trpc";
import { friendlyErrorMessage } from "@/lib/friendlyError";
import { Archive, Download, History, ShieldCheck, TriangleAlert, Upload } from "@/components/icons";
import { useState } from "react";
import { toast } from "sonner";

type Validation = {
  ok: boolean;
  errors: string[];
  warnings: string[];
  checksumOk: boolean;
  totalIncoming: number;
  totalCurrent: number;
  preview: { key: string; label: string; current: number; incoming: number; change: number }[];
  destructiveGate: string;
};

function downloadJson(fileName: string, value: unknown) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const href = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = href;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(href);
}

export function BackupRestore({ schoolId }: { schoolId: number }) {
  const overview = trpc.nsos.trust.backupRestore.useQuery({ schoolId });
  const createSnapshot = trpc.nsos.trust.createSnapshot.useMutation();
  const dryRun = trpc.nsos.trust.dryRunRestore.useMutation();
  const requestRestore = trpc.nsos.trust.requestRestore.useMutation();
  const [backup, setBackup] = useState<Record<string, unknown> | null>(null);
  const [fileName, setFileName] = useState("");
  const [validation, setValidation] = useState<Validation | null>(null);
  const [confirmation, setConfirmation] = useState("");
  const data = overview.data;
  const busy = createSnapshot.isPending || dryRun.isPending || requestRestore.isPending;

  async function snapshot() {
    try {
      const result = await createSnapshot.mutateAsync({ schoolId });
      downloadJson(result.backup.fileName, result.backup);
      toast.success("Backup snapshot created and downloaded. Keep it somewhere safe.");
      overview.refetch();
    } catch (error) {
      toast.error(friendlyErrorMessage(error));
    }
  }

  async function chooseFile(file: File | undefined) {
    setValidation(null);
    setConfirmation("");
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as Record<string, unknown>;
      setBackup(parsed);
      setFileName(file.name);
    } catch {
      setBackup(null);
      setFileName("");
      toast.error("That file is not a readable School OS backup JSON file.");
    }
  }

  async function runDryRun() {
    if (!backup) return;
    try {
      const result = await dryRun.mutateAsync({ schoolId, backup });
      setValidation(result);
      toast.success(result.ok ? "Dry run passed. No records changed." : "Dry run stopped. No records changed.");
      overview.refetch();
    } catch (error) {
      toast.error(friendlyErrorMessage(error));
    }
  }

  async function prepareRestore() {
    if (!backup || !validation?.ok) return;
    try {
      const result = await requestRestore.mutateAsync({ schoolId, backup, confirmation });
      downloadJson(result.rollbackBackup.fileName, result.rollbackBackup);
      toast.success("Rollback snapshot downloaded. Restore request recorded, no records changed yet.");
      overview.refetch();
    } catch (error) {
      toast.error(friendlyErrorMessage(error));
    }
  }

  return (
    <section className="overflow-hidden rounded-lg border border-[#cbe6dd] bg-white dark:border-[#24406e] dark:bg-[#0d1d3d]">
      <div className="bg-[#0b2350] p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-md bg-[#ddeee8] text-[#0f4a3a]"><ShieldCheck className="h-5 w-5" /></span>
              <p className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#baddd1]">Backup and restore, owner only</p>
            </div>
            <h3 className="mt-3 text-xl font-semibold">Check a backup before anything changes.</h3>
            <p className="mt-1 text-xs leading-5 text-[#cee7df]">
              Create a snapshot, download it, upload a backup file, validate the checksum and school, preview differences and run a dry run. No record changes during checks.
            </p>
          </div>
          <button type="button" disabled={busy} onClick={snapshot} className="inline-flex min-h-12 items-center gap-2 rounded-md bg-[#0b6b4f] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#095c43] disabled:cursor-not-allowed disabled:opacity-60">
            <Download className="h-4 w-4" /> {createSnapshot.isPending ? "Creating snapshot..." : "Create backup snapshot"}
          </button>
        </div>
        {data && (
          <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
            <Stat label="School" value={data.schoolName} />
            <Stat label="Current records" value={String(data.manifestSummary.totalRecords)} />
            <Stat label="Backup groups" value={String(data.manifestSummary.tables)} />
            <Stat label="Snapshots recorded" value={String(data.snapshots.length)} />
          </div>
        )}
      </div>

      <div className="grid gap-6 p-5 text-[#12315f] dark:text-[#e6edf9] sm:p-6">
        <div className="flex gap-2.5 rounded-md border border-[#f0d9b5] bg-[#fff8ea] p-3.5 dark:border-[#6b521f] dark:bg-[#2a2110]">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8a5a12]" />
          <p className="text-[11px] leading-5 text-[#6b521f] dark:text-[#f0d9b5]">
            Manual backup only. School OS does not claim automatic cloud backup here. Keep backup files outside this phone or computer. A backup for another school, a changed checksum or a secret field stops the check.
          </p>
        </div>

        <div>
          <p className="flex items-center gap-2 text-sm font-semibold"><Upload className="h-4 w-4 text-[#0b6b4f]" /> Upload restore file</p>
          <label className="mt-3 flex min-h-12 cursor-pointer flex-wrap items-center gap-3 rounded-md border border-dashed border-[#9fc9bb] px-4 py-3 text-xs font-semibold dark:border-[#2c5f4f]">
            <span>{fileName || "Choose School OS backup JSON"}</span>
            <input type="file" accept="application/json,.json" className="sr-only" onChange={event => chooseFile(event.target.files?.[0])} />
          </label>
          <button type="button" disabled={!backup || busy} onClick={runDryRun} className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-md bg-[#0b2350] px-4 py-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#0b6b4f]">
            <Archive className="h-4 w-4" /> {dryRun.isPending ? "Checking..." : "Validate and dry run"}
          </button>
        </div>

        {validation && (
          <div className="grid gap-4">
            <div className={`rounded-md border p-4 ${validation.ok ? "border-[#bfe3d6] bg-[#effaf5] dark:border-[#1d5c48] dark:bg-[#0c2b22]" : "border-[#f0c9c2] bg-[#fff3f0] dark:border-[#7a352c] dark:bg-[#331612]"}`}>
              <p className="text-sm font-bold">{validation.ok ? "Dry run passed. No records changed." : "Dry run stopped. No records changed."}</p>
              <p className="mt-1 text-xs tabular-nums">Checksum {validation.checksumOk ? "matches" : "does not match"}. Current {validation.totalCurrent} records. Incoming {validation.totalIncoming} records.</p>
              {validation.errors.map(error => <p key={error} className="mt-1 text-xs font-semibold">{error}</p>)}
              {validation.warnings.map(warning => <p key={warning} className="mt-1 text-xs">{warning}</p>)}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs tabular-nums">
                <thead><tr className="border-b border-[#d7e6df] dark:border-[#24406e]"><th className="py-2 pr-3">Group</th><th className="py-2 pr-3">Current</th><th className="py-2 pr-3">Incoming</th><th className="py-2">Change</th></tr></thead>
                <tbody>
                  {validation.preview.map(row => (
                    <tr key={row.key} className="border-b border-[#edf3f0] dark:border-[#1b335f]">
                      <td className="py-2 pr-3 font-semibold">{row.label}</td><td className="py-2 pr-3">{row.current}</td><td className="py-2 pr-3">{row.incoming}</td><td className="py-2">{row.change > 0 ? `+${row.change}` : row.change}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {validation.ok && data && (
              <div className="grid gap-3 rounded-md border border-[#d7e6df] p-4 dark:border-[#24406e]">
                <p className="text-xs leading-5">{validation.destructiveGate}</p>
                <label className="grid gap-1 text-xs font-semibold">
                  Type exact school name: {data.schoolName}
                  <input value={confirmation} onChange={event => setConfirmation(event.target.value)} className="min-h-12 rounded-md border border-[#b9cdc5] bg-white px-3 text-sm text-[#12315f] dark:border-[#35507f] dark:bg-[#0b2350] dark:text-white" />
                </label>
                <button type="button" disabled={busy || confirmation.trim() !== data.schoolName.trim()} onClick={prepareRestore} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-[#0b6b4f] px-4 py-3 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
                  <ShieldCheck className="h-4 w-4" /> Create rollback snapshot and record restore request
                </button>
              </div>
            )}
          </div>
        )}

        <div>
          <p className="flex items-center gap-2 text-sm font-semibold"><History className="h-4 w-4 text-[#0b6b4f]" /> Backup history</p>
          <div className="mt-3 grid gap-2">
            {data?.history.length ? data.history.map((row, index) => (
              <div key={`${row.occurredAt}-${index}`} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#def1eb] p-3 text-xs dark:border-[#24406e]">
                <span className="font-semibold">{row.eventType.replaceAll("_", " ")}</span>
                <span className="tabular-nums opacity-75">{new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(row.occurredAt))}</span>
              </div>
            )) : <p className="text-xs opacity-75">No backup history yet. Create the first snapshot above.</p>}
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-white/15 bg-black/10 p-3">
      <p className="truncate text-sm font-semibold tabular-nums sm:text-base">{value}</p>
      <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[.1em] text-[#baddd1]">{label}</p>
    </div>
  );
}
