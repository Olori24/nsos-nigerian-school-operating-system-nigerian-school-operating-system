import { trpc } from "@/lib/trpc";
import { buildExpiredRecommendationCsv } from "@/lib/expiredRecommendationCsv";
import { Download, Flag, FlagOff, ShieldAlert, TimerOff } from "@/components/icons";
import { useState } from "react";
import { toast } from "sonner";

type RevisionAlert = { id: number; classLabel: string; subjectLabel: string; termLabel: string; recipientName?: string | null; recommendedAt: Date | null; recommendationExpiresAt: Date | null; createdAt: Date };

function localDateTime(value: Date | string | null | undefined) {
  if (!value) return "";
  const date = new Date(value);
  const offset = date.getTimezoneOffset();
  return new Date(date.getTime() - offset * 60_000).toISOString().slice(0, 16);
}

function displayDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

export function LeaderSchemeRevisionPriorityControls({ schoolId, onDone }: { schoolId: number; onDone: () => void }) {
  const alerts = trpc.nsos.academics.schemeRevisionNotificationsForManagement.useQuery({ schoolId });
  const [expiryDrafts, setExpiryDrafts] = useState<Record<number, string>>({});
  const recommend = trpc.nsos.academics.setSchemeRevisionNotificationRecommended.useMutation({ onSuccess: result => { toast.success(result.recommended ? (result.recommendationExpiresAt ? "Recommended priority set with an automatic expiry." : "Recommended priority set without an expiry.") : "Leader recommendation cleared."); alerts.refetch(); onDone(); }, onError: error => toast.error(error.message) });
  const rows = (alerts.data ?? []) as RevisionAlert[];
  const recommendedCount = rows.filter(row => row.recommendedAt).length;
  const updateExpiry = (alert: RevisionAlert, value: string) => setExpiryDrafts(current => ({ ...current, [alert.id]: value }));
  const expiryValue = (alert: RevisionAlert) => expiryDrafts[alert.id] ?? localDateTime(alert.recommendationExpiresAt);

  return <section className="rounded-[1.2rem] border border-[#ead6a0] bg-white p-5 shadow-[0_10px_32px_rgba(16,45,35,0.035)] sm:p-6"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff1c9] text-[#785714]"><Flag className="h-5 w-5" /></span><div><p className="text-sm font-semibold text-[#413516]">Leader-recommended revision priorities</p><p className="mt-1 text-xs leading-5 text-[#716034]">Flag a specific re-import alert when the assigned teacher should give it prompt attention. A blank expiry keeps the recommendation active until you clear it; a future expiry clears it automatically. This does not publish, approve, or replace a teacher’s personal pin.</p></div></div>{rows.length ? <div className="mt-4 grid gap-2">{rows.slice(0, 12).map(alert => <div key={alert.id} className={`rounded-xl border p-3 ${alert.recommendedAt ? "border-[#d9b65f] bg-[#fffdf5]" : "border-[#e8e5da] bg-[#fbfcfa]"}`}><div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap items-center gap-1.5"><p className="text-xs font-bold text-[#384b41]">{alert.classLabel} · {alert.subjectLabel} · {alert.termLabel}</p>{alert.recommendedAt ? <span className="inline-flex items-center gap-1 rounded-full bg-[#f3dfa9] px-2 py-0.5 text-[9px] font-bold text-[#765412]"><Flag className="h-2.5 w-2.5" />Recommended</span> : null}</div><p className="mt-1 text-[11px] text-[#6a7971]">Assigned teacher: {alert.recipientName || "Teacher"} · Re-imported {displayDateTime(alert.createdAt)}</p>{alert.recommendedAt && alert.recommendationExpiresAt ? <p className="mt-1 text-[10px] font-semibold text-[#7a5b18]">Auto-clears {displayDateTime(alert.recommendationExpiresAt)}</p> : alert.recommendedAt ? <p className="mt-1 text-[10px] text-[#7a6b42]">No expiry set</p> : null}</div><button type="button" disabled={recommend.isPending} onClick={() => recommend.mutate({ schoolId, notificationId: alert.id, recommended: false })} className={`inline-flex w-fit items-center gap-1.5 rounded-lg border border-[#d9be78] bg-white px-3 py-2 text-xs font-bold text-[#725412] disabled:opacity-50 ${alert.recommendedAt ? "" : "hidden"}`}><FlagOff className="h-3.5 w-3.5" />Clear priority</button></div>{!alert.recommendedAt ? <div className="mt-3 flex flex-col gap-2 border-t border-[#ede7d6] pt-3 sm:flex-row sm:items-end"><label className="grid min-w-0 flex-1 gap-1 text-[11px] font-bold text-[#65552b]"><span>Optional priority expiry</span><input type="datetime-local" value={expiryValue(alert)} onChange={event => updateExpiry(alert, event.target.value)} className="h-9 rounded-lg border border-[#d9c994] bg-white px-2 text-xs font-medium text-[#4d452d] outline-none focus:border-[#9b7624] focus:ring-2 focus:ring-[#9b7624]/15" /></label><button type="button" disabled={recommend.isPending} onClick={() => { const value = expiryValue(alert); recommend.mutate({ schoolId, notificationId: alert.id, recommended: true, recommendationExpiresAt: value ? new Date(value) : undefined }); }} className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg border border-[#d9be78] bg-white px-3 text-xs font-bold text-[#725412] disabled:opacity-50"><Flag className="h-3.5 w-3.5" />Recommend priority</button></div> : null}</div>)}</div> : <div className="mt-4 rounded-xl border border-dashed border-[#dccb9a] bg-[#fffaf0] p-4 text-xs leading-5 text-[#765d25]">No revised scheme alerts are currently available to recommend. This panel will populate after a scheme is replaced and its assigned teacher is notified.</div>}{recommendedCount ? <p className="mt-3 text-[11px] font-semibold text-[#715417]">{recommendedCount} alert{recommendedCount === 1 ? "" : "s"} currently marked as leader-recommended priority.</p> : null}</section>;
}

type ExpiredOutcome = { id: number; classLabel: string; subjectLabel: string; termLabel: string; recipientName?: string | null; expiresAt: Date; expiredAt: Date | null };

export function ExpiredSchemeRecommendationReport({ schoolId }: { schoolId: number }) {
  const report = trpc.nsos.academics.expiredSchemeRevisionRecommendationReport.useQuery({ schoolId });
  const rows = (report.data ?? []) as ExpiredOutcome[];
  return <section className="rounded-[1.2rem] border border-[#ecd5cf] bg-white p-5 shadow-[0_10px_32px_rgba(86,39,29,0.035)] sm:p-6"><div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#fff0ec] text-[#a34a3c]"><TimerOff className="h-5 w-5" /></span><div><p className="text-sm font-semibold text-[#56352f]">Expired before acknowledgement</p><p className="mt-1 text-xs leading-5 text-[#7c655f]">This report shows recommendation alerts that reached their expiry before the assigned teacher acknowledged them. It is an operational follow-up signal, not a teacher performance score.</p></div></div>{report.isLoading ? <p className="mt-4 text-xs text-[#7c655f]">Loading recommendation outcomes…</p> : rows.length ? <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[590px] text-left text-xs"><thead className="border-b border-[#f0e3df] text-[10px] uppercase tracking-[0.1em] text-[#8c756e]"><tr><th className="px-2 py-2">Teacher</th><th className="px-2 py-2">Plan</th><th className="px-2 py-2">Expiry</th><th className="px-2 py-2">Recorded</th></tr></thead><tbody>{rows.map(row => <tr key={row.id} className="border-b border-[#f5ece9] last:border-0"><td className="px-2 py-3 font-semibold text-[#58413b]">{row.recipientName || "Assigned teacher"}</td><td className="px-2 py-3 text-[#68534d]">{row.classLabel} · {row.subjectLabel} · {row.termLabel}</td><td className="px-2 py-3 text-[#8a4539]">{displayDateTime(row.expiresAt)}</td><td className="px-2 py-3 text-[#75625d]">{row.expiredAt ? displayDateTime(row.expiredAt) : "—"}</td></tr>)}</tbody></table></div> : <div className="mt-4 rounded-xl border border-dashed border-[#e8d5d0] bg-[#fffaf9] p-4 text-xs leading-5 text-[#7c655f]">No leader recommendations have expired before acknowledgement for this school.</div>}</section>;
}

export function ExpiredSchemeRecommendationCsvExport({ schoolId }: { schoolId: number }) {
  const report = trpc.nsos.academics.expiredSchemeRevisionRecommendationReport.useQuery({ schoolId });
  const rows = (report.data ?? []) as ExpiredOutcome[];
  const download = () => {
    const blob = new Blob([buildExpiredRecommendationCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `nsos-expired-recommendations-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };
  return <button type="button" disabled={report.isLoading || !rows.length} onClick={download} className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#d6b8b0] bg-white px-3 py-2 text-xs font-bold text-[#93443a] disabled:cursor-not-allowed disabled:opacity-50"><Download className="h-3.5 w-3.5" />Download CSV for term review</button>;
}
