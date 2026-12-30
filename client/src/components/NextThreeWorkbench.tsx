import { FormEvent, useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Check } from "@/components/icons";
import { admissionsFunnelCompletion, onboardingChecklist, termRolloverPlan, type GuidedStep } from "../../../shared/nextThreeCore";
import { safeCsvCell } from "../../../shared/csvCore";

const card = "rounded-lg border border-[#dde7e4] bg-white p-5 dark:border-white/10 dark:bg-[#10294f] sm:p-6";
const title = "text-lg font-semibold text-[#0b2350] dark:text-white";
const plain = "mt-1 max-w-3xl text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]";
const input = "min-h-12 w-full rounded-md border border-[#cbd8e6] bg-white px-3 text-base text-[#0b2350] dark:border-white/15 dark:bg-[#0b2350] dark:text-white sm:text-sm";
const label = "grid gap-1.5 text-sm font-semibold text-[#0b2350] dark:text-white";
const primary = "inline-flex min-h-12 items-center justify-center rounded-md bg-[#0b6b4f] px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50";
const secondary = "inline-flex min-h-12 items-center justify-center rounded-md border border-[#cbd8e6] px-4 text-sm font-semibold text-[#0b2350] dark:border-white/20 dark:text-white";

function StepList({ steps, onNavigate }: { steps: GuidedStep[]; onNavigate: (view: any) => void }) {
  return (
    <ol className="mt-5 divide-y divide-[#e6edf5] border-y border-[#e6edf5] dark:divide-white/10 dark:border-white/10">
      {steps.map(step => (
        <li key={step.id} className="flex flex-wrap items-center gap-3 py-4">
          <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${step.status === "done" ? "bg-[#0b6b4f] text-white" : step.status === "attention" ? "bg-[#fdf3d7] text-[#7a5a10]" : "bg-[#eef3fa] text-[#0b2350] dark:bg-white/10 dark:text-white"}`}>
            {step.status === "done" ? <Check className="h-4 w-4" /> : step.status === "attention" ? "!" : "·"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#0b2350] dark:text-white">{step.title}</p>
            <p className="mt-0.5 text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">{step.detail}</p>
          </div>
          {step.status !== "done" ? (
            <button type="button" className={secondary} onClick={() => onNavigate(step.view)}>Open</button>
          ) : (
            <span className="text-sm font-semibold text-[#0b6b4f] dark:text-[#7fd1ae]">Done</span>
          )}
        </li>
      ))}
    </ol>
  );
}

export function TermRolloverWizard({ schoolId, academics, finance, results, canConfigure, onNavigate, onDone }: {
  schoolId: number; academics: any; finance: any; results: any; canConfigure: boolean;
  onNavigate: (view: any) => void; onDone: () => void;
}) {
  const plan = useMemo(() => termRolloverPlan({
    sessions: academics?.sessions ?? [], terms: academics?.terms ?? [], classes: academics?.classes ?? [],
    timetable: academics?.timetable ?? [], invoices: finance?.invoices ?? [], publications: results?.publications ?? [],
  }), [academics, finance, results]);
  const [name, setName] = useState("");
  const [startsOn, setStartsOn] = useState("");
  const [endsOn, setEndsOn] = useState("");
  const createTerm = trpc.nsos.academics.createTerm.useMutation({
    onSuccess: () => { toast.success("Next term created. Review classes, fees and timetable before resumption."); onDone(); },
    onError: error => toast.error(error.message),
  });
  const suggestion = plan.suggestion;
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!suggestion || suggestion.existing) return;
    createTerm.mutate({ schoolId, sessionId: suggestion.sessionId, name: name || suggestion.name, startsOn: startsOn || suggestion.startsOn, endsOn: endsOn || suggestion.endsOn });
  };
  return (
    <section className={card} aria-label="Term rollover wizard">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={title}>Term rollover</h2>
          <p className={plain}>Close this term and open the next without losing results or fee balances. Work down the list. Nothing moves on its own.</p>
        </div>
        <p className="text-sm font-semibold tabular-nums text-[#0b6b4f] dark:text-[#7fd1ae]">{plan.doneCount} of {plan.steps.length} ready</p>
      </div>
      <StepList steps={plan.steps} onNavigate={onNavigate} />
      {suggestion && !suggestion.existing ? (
        canConfigure ? (
          <form onSubmit={submit} className="mt-5 grid gap-3 sm:grid-cols-3">
            <label className={label}>Next term name
              <input className={input} value={name} onChange={event => setName(event.target.value)} placeholder={suggestion.name} />
            </label>
            <label className={label}>Starts on
              <input className={input} type="date" value={startsOn} onChange={event => setStartsOn(event.target.value)} />
            </label>
            <label className={label}>Ends on
              <input className={input} type="date" value={endsOn} onChange={event => setEndsOn(event.target.value)} />
            </label>
            <p className="text-sm text-[#4d6076] dark:text-[#c9d5ec] sm:col-span-2">Suggested: {suggestion.name}, {suggestion.startsOn} to {suggestion.endsOn}. Edit before creating.</p>
            <button type="submit" disabled={createTerm.isPending} className={primary}>{createTerm.isPending ? "Creating term..." : "Create next term"}</button>
          </form>
        ) : <p className="mt-5 text-sm text-[#4d6076] dark:text-[#c9d5ec]">Only the owner or an admin can create the next term.</p>
      ) : null}
    </section>
  );
}

export function AdmissionsFunnelCompletion({ applications, classes }: { applications: any[]; classes: any[] }) {
  const funnel = useMemo(() => admissionsFunnelCompletion(applications, classes), [applications, classes]);
  const downloadFollowUp = () => {
    const lines = [["Applicant", "Reference", "Status", "Guardian phone", "Days waiting"], ...funnel.followUp.map(item => [`${item.firstName} ${item.lastName}`, item.applicationNo, item.status, item.guardianPhone, String(item.daysWaiting)])];
    const blob = new Blob([`${lines.map(row => row.map(safeCsvCell).join(",")).join("\n")}\n`], { type: "text/csv" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href; anchor.download = "admissions-follow-up.csv"; anchor.click();
    URL.revokeObjectURL(href);
  };
  return (
    <section className={card} aria-label="Admissions funnel">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={title}>Admissions funnel</h2>
          <p className={plain}>Every enquiry in one line, from application to enrolled pupil. Follow up the oldest first. Nothing is sent automatically.</p>
        </div>
        <button type="button" disabled={!funnel.followUp.length} onClick={downloadFollowUp} className={`${secondary} disabled:opacity-50`}>Follow up list CSV</button>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {funnel.stages.map(stage => (
          <div key={stage.id} className="rounded-md bg-[#f2f6fb] px-4 py-3 dark:bg-white/5">
            <p className="text-2xl font-semibold tabular-nums text-[#0b2350] dark:text-white">{stage.value}</p>
            <p className="mt-1 text-sm leading-5 text-[#4d6076] dark:text-[#c9d5ec]">{stage.label}</p>
          </div>
        ))}
      </div>
      <p className="mt-4 text-sm tabular-nums text-[#4d6076] dark:text-[#c9d5ec]">
        Acceptance rate {funnel.acceptanceRate}% of decided applications. Enrolment rate {funnel.enrolmentRate}% of accepted pupils.
      </p>
      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold text-[#0b2350] dark:text-white">Follow up now, waiting 3 days or more</h3>
          {funnel.followUp.length ? (
            <ul className="mt-2 divide-y divide-[#e6edf5] dark:divide-white/10">
              {funnel.followUp.slice(0, 8).map(item => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="min-w-0 truncate text-[#0b2350] dark:text-white">{item.firstName} {item.lastName} <span className="text-[#4d6076] dark:text-[#c9d5ec]">· {item.applicationNo} · {String(item.status).replace("_", " ")}</span></span>
                  <strong className="shrink-0 tabular-nums text-[#7a5a10] dark:text-[#f0cd78]">{item.daysWaiting} days</strong>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-[#4d6076] dark:text-[#c9d5ec]">Nobody is waiting 3 days or more. The funnel is moving.</p>}
        </div>
        <div>
          <h3 className="text-sm font-semibold text-[#0b2350] dark:text-white">Class places and waitlist</h3>
          {funnel.classRows.length ? (
            <ul className="mt-2 divide-y divide-[#e6edf5] dark:divide-white/10">
              {funnel.classRows.slice(0, 8).map(row => (
                <li key={row.classId} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <span className="text-[#0b2350] dark:text-white">{row.className}</span>
                  <span className="tabular-nums text-[#4d6076] dark:text-[#c9d5ec]">{row.demand} applied{row.capacity ? ` · ${row.capacity} places` : " · capacity not set"}{row.overCapacity ? ` · ${row.overCapacity} over` : ""}</span>
                </li>
              ))}
            </ul>
          ) : <p className="mt-2 text-sm text-[#4d6076] dark:text-[#c9d5ec]">No class demand yet. Share the public admissions link.</p>}
          {funnel.waitlist.length ? (
            <p className="mt-3 rounded-md bg-[#fdf3d7] px-4 py-3 text-sm leading-6 text-[#7a5a10]">
              Waitlist, in application order: {funnel.waitlist.map(item => `${item.firstName} ${item.lastName} (${item.className})`).join(", ")}. Offer places in this order when a seat opens.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}

export function OnboardingChecklist({ students, academics, staff, finance, results, onNavigate }: {
  students: any[]; academics: any; staff: any[]; finance: any; results: any; onNavigate: (view: any) => void;
}) {
  const checklist = useMemo(() => onboardingChecklist({
    students, classes: academics?.classes ?? [], subjects: academics?.subjects ?? [], terms: academics?.terms ?? [],
    sessions: academics?.sessions ?? [], staff, feeStructures: finance?.feeStructures ?? [], publications: results?.publications ?? [],
  }), [students, academics, staff, finance, results]);
  if (checklist.percent === 100) return null;
  return (
    <section className={card} aria-label="School setup checklist">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className={title}>Set up your school</h2>
          <p className={plain}>Six steps to a working school. Each step opens the exact screen. Progress comes from your real records.</p>
        </div>
        <p className="text-sm font-semibold tabular-nums text-[#0b6b4f] dark:text-[#7fd1ae]">{checklist.doneCount} of {checklist.steps.length} done</p>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#e6edf5] dark:bg-white/10" role="progressbar" aria-valuenow={checklist.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Setup progress">
        <div className="h-full bg-[#0b6b4f] transition-[width] duration-150" style={{ width: `${checklist.percent}%` }} />
      </div>
      <StepList steps={checklist.steps} onNavigate={onNavigate} />
    </section>
  );
}
