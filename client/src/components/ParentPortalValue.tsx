import { useMemo, useState } from "react";
import { AlertTriangle, Award, CalendarDays, CheckCircle2, ClipboardCheck, Copy, Download, ReceiptText } from "@/components/icons";
import { toast } from "sonner";
import { buildParentPortalValue, type ParentPortalAction } from "../../../shared/parentPortalCore";

function money(value: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
}

function actionStyle(tone: ParentPortalAction["tone"]) {
  return {
    urgent: "border-[#f0d2cd] bg-[#fdf3f1] text-[#8c352d]",
    attention: "border-[#ecdfbd] bg-[#fdf8ea] text-[#7a5a10]",
    good: "border-[#cfe5d6] bg-[#f2faf4] text-[#176145]",
    info: "border-[#d7e5e8] bg-[#f3f8f9] text-[#216574]",
  }[tone];
}

export function ParentPortalValue({ data }: { data?: any }) {
  const value = useMemo(() => buildParentPortalValue(data), [data]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const child = value.children.find(item => item.studentId === selectedId) ?? value.children[0];

  if (!child) return null;

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(child.summaryText);
      toast.success("Family summary copied.");
    } catch {
      toast.error("Copy is not available on this device. Use download instead.");
    }
  };

  const downloadSummary = () => {
    const blob = new Blob([`${child.summaryText}\n`], { type: "text/plain" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = `${child.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-family-summary.txt`;
    anchor.click();
    URL.revokeObjectURL(href);
    toast.success("Family summary downloaded.");
  };

  return (
    <section className="overflow-hidden rounded-[1.4rem] border border-[#dce7df] bg-white shadow-[0_10px_28px_rgba(25,58,42,.04)]" aria-labelledby="parent-portal-value-title">
      <div className="bg-[#0b3d33] px-5 py-6 text-white sm:px-7">
        <p className="mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#a6d7b5]">Today for your child</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="parent-portal-value-title" className="display-face text-[30px] font-semibold leading-none tracking-[-.04em]">{child.name}</h2>
            <p className="mt-2 text-xs text-white/70">{child.className ?? "Class not shared yet"}{child.admissionNo ? ` · ${child.admissionNo}` : ""} · {value.dateLabel}</p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-3 text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[.12em] text-white/60">Today</p>
            <p className="mt-1 text-sm font-bold capitalize">{child.todayStatus ? child.todayStatus.replaceAll("_", " ") : "Not marked yet"}</p>
          </div>
        </div>
        {value.children.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Choose child">
            {value.children.map(item => (
              <button key={item.studentId} type="button" role="tab" aria-selected={item.studentId === child.studentId} onClick={() => setSelectedId(item.studentId)} className={`rounded-full px-3.5 py-2 text-xs font-bold transition active:scale-[.97] ${item.studentId === child.studentId ? "bg-white text-[#0b3d33]" : "bg-white/10 text-white hover:bg-white/20"}`}>
                {item.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {child.graduationOutcome ? (
        <div className="border-b border-[#edf0eb] bg-[#fff8e6] px-5 py-4 sm:px-7" role="status">
          <p className="text-sm font-bold text-[#7a5a10]">Approved graduation outcome</p>
          <p className="mt-1 text-xs leading-5 text-[#40554b]">
            {child.name} {child.graduationOutcome.finalDecision === "graduate"
              ? `has graduated from ${child.graduationOutcome.className ?? child.className ?? "the final year class"}${child.graduationOutcome.graduationYear ? ` in ${child.graduationOutcome.graduationYear}` : ""}. ${child.graduationOutcome.certificateReady ? `Certificate ready, reference ${child.graduationOutcome.certificateReference ?? "recorded by the school"}.` : "Certificate is withheld until fee clearance is complete."}`
              : `will repeat ${child.graduationOutcome.className ?? child.className ?? "the final year class"}${child.graduationOutcome.nextSessionName ? ` in ${child.graduationOutcome.nextSessionName}` : ""}.`}
            {" "}This outcome was approved by school leadership.
          </p>
        </div>
      ) : null}

      {child.promotionOutcome ? (
        <div className="border-b border-[#edf0eb] bg-[#f2faf4] px-5 py-4 sm:px-7" role="status">
          <p className="text-sm font-bold text-[#176145]">Approved promotion outcome</p>
          <p className="mt-1 text-xs leading-5 text-[#40554b]">
            {child.name} {child.promotionOutcome.finalDecision === "promote" ? `is promoted to ${child.promotionOutcome.targetClassName ?? "the next class"}` : `will repeat ${child.promotionOutcome.targetClassName ?? child.className ?? "the current class"}`}
            {child.promotionOutcome.nextSessionName ? ` in ${child.promotionOutcome.nextSessionName}` : ""}. This outcome was approved by school leadership.
          </p>
        </div>
      ) : null}

      <div className="grid gap-3 px-5 py-5 sm:grid-cols-3 sm:px-7">
        <div className="rounded-2xl border border-[#e2e9e3] bg-[#fbfcfa] p-4">
          <ClipboardCheck className="h-5 w-5 text-[#216574]" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold tracking-[-.03em] text-[#203c31]">{child.attendanceRate30 !== null ? `${child.attendanceRate30}%` : "No record"}</p>
          <p className="mt-1 text-[11px] leading-5 text-[#718178]">Attendance in the last 30 days{child.attendanceRecords30 ? ` from ${child.attendanceRecords30} records, ${child.absent30} absent` : ""}.</p>
        </div>
        <div className="rounded-2xl border border-[#e2e9e3] bg-[#fbfcfa] p-4">
          <ReceiptText className="h-5 w-5 text-[#8a5a12]" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold tracking-[-.03em] text-[#203c31]">{child.feeBalance ? money(child.feeBalance) : "Clear"}</p>
          <p className="mt-1 text-[11px] leading-5 text-[#718178]">{child.overdueAmount ? `${money(child.overdueAmount)} overdue. ` : ""}{child.nextDue ? `Next invoice ${child.nextDue.invoiceNo}${child.nextDue.dueDate ? ` due ${child.nextDue.dueDate}` : ""}.` : "No outstanding issued invoice."}</p>
        </div>
        <div className="rounded-2xl border border-[#e2e9e3] bg-[#fbfcfa] p-4">
          <Award className="h-5 w-5 text-[#644b8a]" aria-hidden="true" />
          <p className="mt-3 text-2xl font-bold tracking-[-.03em] text-[#203c31]">{child.latestResult?.average !== null && child.latestResult?.average !== undefined ? `${child.latestResult.average}%` : "Not published"}</p>
          <p className="mt-1 text-[11px] leading-5 text-[#718178]">{child.latestResult ? `${child.latestResult.cumulativeAverage !== null && child.latestResult.cumulativeAverage !== undefined ? `Cumulative ${child.latestResult.cumulativeAverage}% from ${child.latestResult.cumulativeTerms} term${child.latestResult.cumulativeTerms === 1 ? "" : "s"}${child.latestResult.cumulativePosition ? `, cumulative position ${child.latestResult.cumulativePosition}` : ""}. ` : ""}${child.latestResult.position ? `Term position ${child.latestResult.position}. ` : ""}${child.latestResult.strongestSubject ? `Strongest: ${child.latestResult.strongestSubject}. ` : ""}${child.latestResult.weakestSubject ? `Support: ${child.latestResult.weakestSubject}.` : ""}` : "Published results will appear here."}</p>
        </div>
      </div>

      <div className="grid gap-6 border-t border-[#edf0eb] px-5 py-5 sm:px-7 lg:grid-cols-2">
        <div>
          <p className="flex items-center gap-2 text-sm font-bold text-[#2d4439]"><CalendarDays className="h-4 w-4 text-[#0f5c4f]" aria-hidden="true" /> Lessons today</p>
          {child.lessonsToday.length ? (
            <ol className="mt-3 divide-y divide-[#edf0eb] border-y border-[#edf0eb]">
              {child.lessonsToday.map(lesson => (
                <li key={lesson.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-xs font-bold text-[#30473b]">{lesson.subjectName}</p>
                    <p className="mt-0.5 text-[11px] text-[#718178]">{lesson.room ? lesson.room : "Room not shared"}</p>
                  </div>
                  <span className="mono shrink-0 rounded-lg bg-[#f0f3ef] px-2 py-1 text-[10px] font-semibold text-[#527064]">{lesson.startsAt} to {lesson.endsAt}</span>
                </li>
              ))}
            </ol>
          ) : <p className="mt-3 text-xs leading-5 text-[#718178]">No lessons are shared for today.{child.firstLessonTomorrow ? ` First lesson tomorrow: ${child.firstLessonTomorrow.startsAt} ${child.firstLessonTomorrow.subjectName}.` : ""}</p>}
          {child.latestReceipt && <p className="mt-4 rounded-xl bg-[#f2faf4] px-3.5 py-3 text-[11px] leading-5 text-[#176145]">Latest receipt {child.latestReceipt.receiptNo}: {money(child.latestReceipt.amount)} on {child.latestReceipt.paidOn} by {child.latestReceipt.method}.</p>}
        </div>

        <div>
          <p className="text-sm font-bold text-[#2d4439]">What needs you</p>
          <div className="mt-3 grid gap-2.5">
            {child.actions.map(action => (
              <article key={action.id} className={`flex gap-3 rounded-2xl border px-4 py-3.5 ${actionStyle(action.tone)}`}>
                {action.tone === "good" ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                <div>
                  <p className="text-xs font-bold">{action.title}</p>
                  <p className="mt-1 text-[11px] leading-5 opacity-85">{action.detail}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={copySummary} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0f5c4f] px-4 text-xs font-bold text-white transition hover:bg-[#0c4e43] active:scale-[.97]"><Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy family summary</button>
            <button type="button" onClick={downloadSummary} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dce4dc] px-4 text-xs font-bold text-[#527064] transition hover:bg-[#f5f7f4] active:scale-[.97]"><Download className="h-3.5 w-3.5" aria-hidden="true" /> Download</button>
          </div>
          <p className="mt-3 text-[10px] leading-5 text-[#87938c]">Only your linked child record is shown. Draft invoices, unpublished results and draft promotion and graduation recommendations stay hidden.</p>
        </div>
      </div>
    </section>
  );
}
