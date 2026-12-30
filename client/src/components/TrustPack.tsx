import { trpc } from "@/lib/trpc";
import { friendlyErrorMessage } from "@/lib/friendlyError";
import { Archive, Download, History, KeyRound, ShieldCheck, TriangleAlert, UsersRound } from "@/components/icons";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { TRUST_AUDIT_CATEGORIES, type TrustAuditCategory } from "@shared/trustPackCore";

function whenLabel(value: string | null) {
  if (!value) return "Never";
  return new Intl.DateTimeFormat("en-NG", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(value));
}

export function TrustPack({ schoolId }: { schoolId: number }) {
  const [category, setCategory] = useState<TrustAuditCategory | "all">("all");
  const [downloading, setDownloading] = useState(false);
  const pack = trpc.nsos.trust.pack.useQuery({ schoolId });
  const utils = trpc.useUtils();
  const data = pack.data;

  const events = useMemo(
    () => (data?.audit.events ?? []).filter(event => category === "all" || event.category === category),
    [data, category],
  );

  async function downloadBackup() {
    setDownloading(true);
    try {
      const backup = await utils.nsos.trust.exportSchool.fetch({ schoolId });
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      const href = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.download = backup.fileName;
      anchor.click();
      URL.revokeObjectURL(href);
      toast.success(`Backup downloaded: ${backup.summary.totalRecords} records, checksum ${backup.checksum.slice(0, 12)}. Keep it somewhere safe.`);
      pack.refetch();
    } catch (error) {
      toast.error(friendlyErrorMessage(error));
    } finally {
      setDownloading(false);
    }
  }

  const backupDue = data?.backup.status !== "fresh";

  return (
    <section className="overflow-hidden rounded-[1.3rem] border border-[#cfe2d4] bg-white shadow-[0_10px_28px_rgba(18,52,40,.06)]">
      <div className="bg-[linear-gradient(120deg,#0b3d33,#116149)] p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#dcefe1] text-[#0f4a3a]"><ShieldCheck className="h-5 w-5" /></span>
              <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[#b8dfc3]">Trust pack and backup</p>
            </div>
            <h3 className="mt-3 text-xl font-black">Your records are safe, and you can prove it.</h3>
            <p className="mt-1 text-xs leading-5 text-[#cfe6d6]">
              Every fee, score, attendance and access change is written to the audit trail below. Download a full backup of your school records any time. Only the owner and administrators can open this panel.
            </p>
          </div>
          <button type="button" disabled={downloading || pack.isLoading} onClick={downloadBackup} className="inline-flex items-center gap-2 rounded-xl bg-[#f3c96b] px-4 py-3 text-xs font-extrabold text-[#3e2c10] transition hover:bg-[#eabd55] disabled:cursor-not-allowed disabled:opacity-60">
            <Download className="h-4 w-4" /> {downloading ? "Preparing backup..." : "Download backup now"}
          </button>
        </div>

        {data && (
          <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
            <Stat label="Last backup" value={whenLabel(data.backup.lastExportedAt)} />
            <Stat label="Backup status" value={data.backup.status === "fresh" ? "Fresh" : data.backup.status === "due" ? "Due today" : "Never taken"} />
            <Stat label="Records in backup" value={String(data.manifestSummary.totalRecords)} />
            <Stat label="Changes last 7 days" value={String(data.audit.last7Days)} />
          </div>
        )}
      </div>

      <div className="grid gap-6 p-5 sm:p-6">
        {pack.isLoading ? (
          <p className="text-xs text-[#718178]">Checking your audit trail and backup...</p>
        ) : !data ? (
          <p className="text-xs text-[#a2443a]">Could not load the trust pack. Refresh and try again.</p>
        ) : (
          <>
            {backupDue && (
              <div className="flex gap-2.5 rounded-xl border border-[#f0d9b5] bg-[#fff8ea] p-3.5">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#8a5a12]" />
                <p className="text-[11px] leading-5 text-[#6b521f]"><span className="font-extrabold">{data.backup.label}</span> The file holds pupils, guardians, classes, fees, payments, attendance, scores and results, with a checksum so you can prove it was not changed. It never holds passwords, provider credentials or bank account numbers.</p>
              </div>
            )}

            <div>
              <p className="flex items-center gap-2 text-sm font-black text-[#20342c]"><Archive className="h-4 w-4 text-[#116149]" /> What the backup holds</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {data.manifest.map(entry => (
                  <span key={entry.key} className="rounded-full bg-[#eef5f0] px-2.5 py-1 text-[10px] font-bold text-[#31584a]">{entry.label}: {entry.records}</span>
                ))}
              </div>
              <p className="mt-2 text-[10px] leading-4 text-[#8a978e]">Daily rule: download again 24 hours after the last backup, and after big imports or result publishing. Keep copies outside this phone or computer, for example school email or a flash drive kept by the proprietor.</p>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2 text-sm font-black text-[#20342c]"><History className="h-4 w-4 text-[#116149]" /> Audit trail</p>
                <p className="text-[10px] font-bold text-[#718178]">Fees {data.audit.categoryCounts7Days.fees} · Scores {data.audit.categoryCounts7Days.scores} · Attendance {data.audit.categoryCounts7Days.attendance} · Data {data.audit.categoryCounts7Days.data} in 7 days</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Audit trail filter">
                {TRUST_AUDIT_CATEGORIES.map(item => (
                  <button key={item.key} type="button" onClick={() => setCategory(item.key)} className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold transition ${category === item.key ? "bg-[#0f4a3a] text-white" : "bg-[#eef5f0] text-[#31584a] hover:bg-[#dcefe1]"}`}>
                    {item.label}
                  </button>
                ))}
              </div>
              <div className="mt-3 grid max-h-[26rem] gap-2 overflow-y-auto pr-1">
                {events.length ? events.map(event => (
                  <div key={event.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3ece5] bg-[#fbfdfb] p-3.5">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#20342c]">{event.label}</p>
                      <p className="mt-0.5 text-[10px] text-[#718178]">By {event.actorName} · {event.targetType}{event.targetId ? ` ${event.targetId}` : ""}</p>
                    </div>
                    <p className="text-[10px] font-bold text-[#8a978e]">{whenLabel(event.occurredAt)}</p>
                  </div>
                )) : (
                  <p className="rounded-xl border border-dashed border-[#cfe2d4] p-4 text-xs leading-5 text-[#5e7266]">No changes in this group yet. Fee, score, attendance and access changes will appear here with who made them and when.</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div>
                <p className="flex items-center gap-2 text-sm font-black text-[#20342c]"><UsersRound className="h-4 w-4 text-[#116149]" /> Who has access</p>
                <div className="mt-3 grid gap-2">
                  {data.people.length ? data.people.map(person => (
                    <div key={person.userId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e3ece5] bg-[#fbfdfb] p-3">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-[#20342c]">{person.name}</p>
                        <p className="truncate text-[10px] text-[#718178]">{person.email ?? "No email shown"}</p>
                      </div>
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${person.status === "active" ? "bg-[#e6f5e9] text-[#176145]" : "bg-[#fff3dd] text-[#855d15]"}`}>{person.role} · {person.status}</span>
                    </div>
                  )) : <p className="text-xs text-[#718178]">No school members yet.</p>}
                </div>
              </div>
              <div>
                <p className="flex items-center gap-2 text-sm font-black text-[#20342c]"><KeyRound className="h-4 w-4 text-[#116149]" /> What each role can do</p>
                <div className="mt-3 grid gap-2">
                  {data.roleRows.map(row => (
                    <div key={row.role} className="flex items-start justify-between gap-3 rounded-xl border border-[#e3ece5] bg-[#fbfdfb] p-3">
                      <div>
                        <p className="text-xs font-bold text-[#20342c]">{row.label}</p>
                        <p className="mt-0.5 text-[10px] leading-4 text-[#718178]">{row.canDo}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${row.backup ? "bg-[#e6f5e9] text-[#176145]" : "bg-[#f2f4f1] text-[#718178]"}`}>{row.backup ? "Backup yes" : "No backup"}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-white/15 bg-black/10 p-3">
      <p className="truncate text-sm font-black sm:text-base">{value}</p>
      <p className="mt-0.5 text-[9px] font-extrabold uppercase tracking-[.1em] text-[#b8dfc3]">{label}</p>
    </div>
  );
}
