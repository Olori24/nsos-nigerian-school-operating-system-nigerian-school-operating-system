import { trpc } from "@/lib/trpc";
import { friendlyErrorMessage } from "@/lib/friendlyError";
import { AlarmClock, BellRing, CheckCircle2, MessageCircle, ShieldCheck, TriangleAlert } from "@/components/icons";
import { useState } from "react";
import { toast } from "sonner";

const skipLabel: Record<string, string> = {
  no_guardian: "No guardian linked",
  opted_out: "Parent opted out",
  no_consent: "No WhatsApp consent yet",
  no_valid_phone: "Check phone number",
  already_queued: "Already in WhatsApp queue",
  already_sent: "Alert already sent",
};
const consentLabel: Record<string, string> = { consented: "Consent yes", opted_out: "Opted out", not_recorded: "No consent yet" };

export function AbsenceAlert({ schoolId, onQueued }: { schoolId: number; onQueued?: () => void }) {
  const [date, setDate] = useState<string | undefined>(undefined);
  const overview = trpc.nsos.attendance.absenceAlertOverview.useQuery({ schoolId, date });
  const queue = trpc.nsos.attendance.queueAbsenceAlerts.useMutation({
    onSuccess: r => {
      toast.success(`${r.queued.length} absence alert${r.queued.length === 1 ? "" : "s"} queued. ${r.skipped.length} skipped. Nothing sent yet, open WhatsApp in Communications.`);
      overview.refetch();
      onQueued?.();
    },
    onError: e => toast.error(friendlyErrorMessage(e)),
  });
  const data = overview.data;
  const register = data?.register;

  return (
    <section className="premium-card overflow-hidden rounded-[1.6rem]">
      <div className="premium-hero p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f0cd78] text-[#0b2350]"><AlarmClock className="h-5 w-5" /></span><p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[#f0cd78]">Absence alert before 9am</p></div>
            <h3 className="display-face mt-3 text-3xl font-semibold leading-tight">Tell parents before 9am when a pupil is absent.</h3>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-[#dbeafe]">Mark the register, then queue one consent checked WhatsApp alert per guardian. You open WhatsApp in Communications, send, then mark sent. Nothing sends automatically. Excused pupils are never alerted.</p>
          </div>
          <label className="text-[10px] font-extrabold uppercase tracking-wide text-[#f0cd78]">Register date
            <input type="date" aria-label="Absence alert date" value={date ?? data?.date ?? ""} onChange={e => setDate(e.target.value || undefined)} className="mt-1 block h-10 rounded-lg border border-white/25 bg-white px-3 text-sm font-bold normal-case tracking-normal text-[#0b2350] outline-none" />
          </label>
        </div>
        {data && <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-extrabold text-white">
          <BellRing className="h-3.5 w-3.5" />
          {data.isToday
            ? data.window.beforeNine
              ? `Lagos time ${data.window.timeLabel}. ${data.window.minutesToNine} minutes to the 9am target.`
              : `Lagos time ${data.window.timeLabel}. Past the 9am target, queue now so parents still hear today.`
            : `Showing ${data.dateLabel}. Queueing uses that register date.`}
        </p>}
        {register && <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          <Stat label="Enrolled" value={register.enrolled} />
          <Stat label="Marked" value={register.marked} />
          <Stat label="Unmarked" value={register.unmarked} />
          <Stat label="Present" value={register.present} />
          <Stat label="Late" value={register.late} />
          <Stat label="Absent" value={register.absent} />
          <Stat label="Excused" value={register.excused} />
        </div>}
      </div>

      <div className="p-5 sm:p-6">
        {overview.isLoading ? <p className="text-sm font-semibold text-[#4d6076] dark:text-[#c9d5ec]">Checking today&apos;s register...</p> : !data ? <p className="text-sm font-bold text-[#8a3324] dark:text-[#fda4af]">Could not load the absence alert list. Refresh and try again.</p> : <>
          {data.classGaps.length > 0 && <div className="mb-4 flex gap-2.5 rounded-xl border border-[#d8b45a]/60 bg-[#fffaf0] dark:border-[#7a5410] dark:bg-[#2b2110] p-3.5">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#7a5410] dark:text-[#f0cd78]" />
            <div className="text-[11px] leading-5 text-[#5c430f] dark:text-[#fde68a]">
              <p className="font-extrabold">Register not complete yet. Unmarked pupils get no alert, so finish these classes first if you can.</p>
              <p>{data.classGaps.map(c => `${c.className}: ${c.unmarked} unmarked of ${c.enrolled}`).join(" · ")}</p>
            </div>
          </div>}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="display-face text-xl font-semibold text-[#0b2350] dark:text-white">{data.absentPupils} absent pupil{data.absentPupils === 1 ? "" : "s"} · {data.readyToQueue} ready to queue · {data.alreadyQueued} in queue · {data.alreadySent} sent</p>
            <button type="button" disabled={!data.readyToQueue || queue.isPending} onClick={() => queue.mutate({ schoolId, date: data.date })} className="inline-flex items-center gap-2 rounded-xl bg-[#0b6b4f] px-4 py-3 text-xs font-extrabold text-white shadow-[0_12px_28px_rgba(11,107,79,.22)] transition hover:bg-[#084f3a] disabled:cursor-not-allowed disabled:opacity-50">
              <MessageCircle className="h-4 w-4" /> {queue.isPending ? "Queueing..." : `Queue ${data.readyToQueue || ""} absence alert${data.readyToQueue === 1 ? "" : "s"}`}
            </button>
          </div>

          <div className="mt-4 grid max-h-[30rem] gap-2 overflow-y-auto pr-1">
            {data.rows.length ? data.rows.map((row, index) => (
              <div key={`${row.studentId}-${row.guardianId ?? "none"}-${index}`} className="rounded-2xl border border-[#e5e0d2] bg-white p-3.5 shadow-sm dark:border-[#2c4774] dark:bg-[#0d2247]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2.5 text-sm font-extrabold text-[#0b2350] dark:text-white"><span className="premium-avatar h-9 w-9 text-[10px]" aria-hidden="true">{row.studentName.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()}</span><span>{row.studentName}</span>{row.className ? <span className="font-semibold text-[#4d6076] dark:text-[#c9d5ec]"> · {row.className}</span> : null}{row.absentDays30 >= 3 ? <span className="ml-2 rounded-full bg-[#fee9e7] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide text-[#8a3324] dark:bg-[#331a22] dark:text-[#fda4af]">{row.absentDays30} absences in 30 days</span> : null}</p>
                  {row.decision.queue
                    ? <span className="inline-flex items-center gap-1 rounded-full bg-[#0b6b4f] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-white"><CheckCircle2 className="h-3 w-3" /> Ready</span>
                    : <span className="rounded-full bg-[#d8b45a] px-2.5 py-1 text-[9px] font-extrabold uppercase tracking-wide text-[#171106]">{skipLabel[row.decision.reason] ?? row.decision.reason}</span>}
                </div>
                <p className="mt-1 text-[11px] leading-5 text-[#4d6076] dark:text-[#c9d5ec]">{row.guardianName ? `${row.guardianName}${row.relationship ? ` (${row.relationship})` : ""} · ${row.phone ?? "No phone"} · ${consentLabel[row.consent]}` : "Link a guardian to this pupil so the school can reach home."}</p>
                {row.body && <p className="mt-2 rounded-xl bg-[#fbf8f1] p-2.5 text-[11px] leading-5 text-[#24493a] dark:bg-[#12294f] dark:text-[#d9fbe8]">{row.body}</p>}
              </div>
            )) : <p className="rounded-xl border border-dashed border-[#d8b45a] p-4 text-xs leading-5 text-[#4d6076] dark:text-[#c9d5ec]">No pupil is marked absent for {data.dateLabel}. Mark the register below, then absent pupils appear here ready to alert.</p>}
          </div>

          <p className="mt-3 flex gap-1.5 text-[10px] leading-4 text-[#4d6076] dark:text-[#c9d5ec]"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Consent, opt out, bad numbers and duplicates for the same pupil and day are skipped with the reason shown. Record consent in Communications. Siblings each get their own alert naming the right pupil.</p>
        </>}
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div className="rounded-xl border border-white/15 bg-[#07162f]/55 p-3"><p className="text-lg font-black">{value}</p><p className="text-[9px] font-extrabold uppercase tracking-[.1em] text-[#c9d5ec]">{label}</p></div>;
}
