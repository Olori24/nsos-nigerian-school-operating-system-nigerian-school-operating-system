import { useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { DEFAULT_GRADUATION_RULES } from "../../../shared/graduationCore";

const input = "min-h-11 w-full rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const label = "grid gap-1.5 text-xs font-semibold text-[#43534c]";

function stateStyle(state: string) {
  return {
    graduate: "bg-[#e7f4ec] text-[#176145]",
    review: "bg-[#fdf3d7] text-[#7a5a10]",
    repeat: "bg-[#fdecea] text-[#8c352d]",
    blocked: "bg-[#eef1ef] text-[#52635a]",
  }[state] ?? "bg-[#eef1ef] text-[#52635a]";
}

const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);

export function GraduationWorkspace({ schoolId, sessions, classes, role, onDone }: {
  schoolId: number;
  sessions: any[];
  classes: any[];
  role: string;
  onDone?: () => void;
}) {
  const [sessionId, setSessionId] = useState("");
  const [nextSessionId, setNextSessionId] = useState("");
  const [classId, setClassId] = useState("");
  const [rules, setRules] = useState({ ...DEFAULT_GRADUATION_RULES, coreSubjectsText: DEFAULT_GRADUATION_RULES.coreSubjects.join(", ") });
  const [decisions, setDecisions] = useState<Record<number, { decision: "graduate" | "repeat"; reason: string; waiver: string }>>({});
  const utils = trpc.useUtils();
  const ready = Boolean(sessionId && classId);
  const rulesInput = useMemo(() => ({
    promoteAt: Number(rules.promoteAt),
    reviewAt: Number(rules.reviewAt),
    corePassAt: Number(rules.corePassAt),
    attendanceAt: Number(rules.attendanceAt),
    coreSubjects: rules.coreSubjectsText.split(",").map(item => item.trim()).filter(Boolean),
  }), [rules]);
  const selection = {
    schoolId,
    sessionId: Number(sessionId || 0),
    classId: Number(classId || 0),
    ...(nextSessionId ? { nextSessionId: Number(nextSessionId) } : {}),
    rules: rulesInput,
  };
  const overview = trpc.nsos.ops.graduationOverview.useQuery(selection, { enabled: ready });
  const refresh = async () => {
    await utils.nsos.ops.graduationOverview.invalidate();
    onDone?.();
  };
  const save = trpc.nsos.ops.saveGraduationDecision.useMutation({
    onSuccess: async result => { toast.success(result.note); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const approve = trpc.nsos.ops.approveGraduations.useMutation({
    onSuccess: async result => { toast.success(result.note); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const reverse = trpc.nsos.ops.reverseGraduations.useMutation({
    onSuccess: async result => { toast.success(result.note); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const data = overview.data;
  const canApprove = role === "owner" || role === "admin";

  const download = () => {
    if (!data) return;
    const lines = [
      ["Pupil", "Admission number", "Cumulative average", "Attendance", "Fee outstanding", "Recommendation", "Final decision", "Certificate ready", "Certificate reference", "Reasons"].join(","),
      ...data.rows.map((row: any) => [
        row.name,
        row.admissionNo,
        row.cumulativeAverage ?? "",
        row.attendanceRate ?? "",
        row.feeOutstanding,
        row.recommendationLabel,
        row.finalDecision ?? "",
        row.certificateReady ? "yes" : "no",
        row.certificateReference,
        row.reasons.join(" "),
      ].map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")),
    ];
    const blob = new Blob([`${lines.join("\n")}\n`], { type: "text/csv" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = "graduation-list.csv";
    anchor.click();
    URL.revokeObjectURL(href);
  };

  return (
    <section className="rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6" aria-label="Graduation engine">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#17382e]">Graduation engine</h3>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-[#68776e]">
            Final year outcomes from cumulative average, core subjects, attendance and fee clearance.
            Blocked pupils need published results and complete scores. Fee clearance controls certificate release.
            Nothing closes until the owner or an admin approves.
          </p>
        </div>
        {data ? (
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-[#e7f4ec] px-3 py-1.5 text-[#176145]">Graduate {data.counts.graduate}</span>
            <span className="rounded-full bg-[#fdf3d7] px-3 py-1.5 text-[#7a5a10]">Review {data.counts.review}</span>
            <span className="rounded-full bg-[#fdecea] px-3 py-1.5 text-[#8c352d]">Repeat {data.counts.repeat}</span>
            <span className="rounded-full bg-[#eef1ef] px-3 py-1.5 text-[#52635a]">Blocked {data.counts.blocked}</span>
            <span className="rounded-full bg-[#fff3d6] px-3 py-1.5 text-[#7a5a10]">Certificates ready {data.counts.certificateReady}</span>
          </div>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className={label}>Final session
          <select aria-label="Graduation session" className={input} value={sessionId} onChange={e => setSessionId(e.target.value)}>
            <option value="">Select session</option>
            {sessions.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className={label}>Final year class
          <select aria-label="Graduation final year class" className={input} value={classId} onChange={e => setClassId(e.target.value)}>
            <option value="">Select final year class</option>
            {classes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className={label}>Next session for repeat pupils
          <select aria-label="Graduation next session" className={input} value={nextSessionId} onChange={e => setNextSessionId(e.target.value)}>
            <option value="">Only needed if anyone repeats</option>
            {sessions.filter(item => String(item.id) !== sessionId).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
      </div>

      <details className="mt-4 rounded-xl border border-[#e2e9e3] bg-[#fbfcfa] p-4">
        <summary className="cursor-pointer text-xs font-bold text-[#2d4439]">Graduation rules for this school</summary>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {([
            ["promoteAt", "Graduate at %"],
            ["reviewAt", "Review from %"],
            ["corePassAt", "Core pass %"],
            ["attendanceAt", "Attendance review below %"],
          ] as const).map(([key, text]) => (
            <label key={key} className={label}>{text}
              <input className={input} type="number" min="0" max="100" value={rules[key]} onChange={e => setRules({ ...rules, [key]: Number(e.target.value) })} />
            </label>
          ))}
          <label className={label}>Core subjects
            <input className={input} value={rules.coreSubjectsText} onChange={e => setRules({ ...rules, coreSubjectsText: e.target.value })} />
          </label>
        </div>
      </details>

      {!ready ? <p className="mt-4 rounded-xl bg-[#f7faf7] p-4 text-sm text-[#68776e]">Choose final session and final year class to build the graduation list.</p> : null}
      {overview.isLoading ? <p className="mt-4 text-sm text-[#68776e]">Building graduation recommendations...</p> : null}
      {overview.error ? <p className="mt-4 rounded-xl bg-[#fff1e8] p-3 text-sm text-[#7a3b12]">{overview.error.message}</p> : null}

      {data ? (
        <>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7faf7] p-4">
            <p className="max-w-2xl text-xs leading-5 text-[#52635a]">{data.gate.note} {data.note}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={download} className="min-h-11 rounded-xl border border-[#dce4dc] px-4 text-xs font-bold text-[#40554b]">Download graduation list</button>
              {canApprove && data.counts.approved > 0 ? (
                <button type="button" disabled={reverse.isPending} onClick={() => reverse.mutate({ schoolId, sessionId: Number(sessionId), classId: Number(classId), ...(nextSessionId ? { nextSessionId: Number(nextSessionId) } : {}) })} className="min-h-11 rounded-xl border border-[#e5c4c0] px-4 text-xs font-bold text-[#8c352d] disabled:opacity-50">
                  Reverse approval
                </button>
              ) : null}
              {canApprove ? (
                <button type="button" disabled={!data.gate.ready || approve.isPending || data.counts.approved === data.rows.length} onClick={() => approve.mutate(selection)} className="min-h-11 rounded-xl bg-[#0f5c4f] px-4 text-xs font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">
                  Approve graduations
                </button>
              ) : <span className="rounded-xl bg-[#eef1ef] px-4 py-3 text-xs font-bold text-[#52635a]">Owner or admin approval required</span>}
            </div>
          </div>

          {!data.rows.length ? <p className="mt-4 rounded-xl bg-[#f7faf7] p-4 text-sm text-[#68776e]">No pupils are enrolled in this final year class for the selected session.</p> : null}
          <div className="mt-4 grid gap-3">
            {data.rows.map((row: any) => {
              const local = decisions[row.studentId] ?? {
                decision: row.finalDecision ?? (row.recommendation === "repeat" ? "repeat" : "graduate"),
                reason: row.decisionReason ?? "",
                waiver: row.clearanceWaiverReason ?? "",
              };
              const needsDecision = row.recommendation !== "blocked" && row.status !== "approved";
              return (
                <article key={row.studentId} className="rounded-2xl border border-[#e2e9e3] bg-[#fbfcfa] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#203c31]">{row.name} <span className="font-semibold text-[#718178]">({row.admissionNo})</span></p>
                      <p className="mt-1 text-xs leading-5 text-[#68776e]">
                        Cumulative {row.cumulativeAverage ?? "not available"}{row.cumulativeAverage !== null ? "%" : ""}
                        {row.cumulativePosition ? `, position ${row.cumulativePosition}` : ""}
                        {`, attendance ${row.attendanceRate ?? "no record"}${row.attendanceRate !== null ? "%" : ""}`}
                        {`, fee outstanding ${money(row.feeOutstanding)}`}
                      </p>
                      <p className="mt-1 text-xs leading-5 text-[#68776e]">
                        {row.certificateReady ? `Certificate ready, reference ${row.certificateReference}.` : row.clearanceNote}
                      </p>
                    </div>
                    <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${stateStyle(row.recommendation)}`}>
                      {row.status === "approved" ? (row.finalDecision === "graduate" ? "Graduated" : "Approved repeat") : row.recommendationLabel}
                    </span>
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-[#52635a]">
                    {row.reasons.map((reason: string) => <li key={reason}>{reason}</li>)}
                  </ul>
                  {needsDecision ? (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-[180px_1fr_1fr_auto]">
                      <label className={label}>Final decision
                        <select aria-label={`Graduation decision for ${row.name}`} className={input} value={local.decision} onChange={e => setDecisions({ ...decisions, [row.studentId]: { ...local, decision: e.target.value as "graduate" | "repeat" } })}>
                          <option value="graduate">Graduate</option>
                          <option value="repeat">Repeat final year</option>
                        </select>
                      </label>
                      <label className={label}>Reason for review or override
                        <input aria-label={`Graduation reason for ${row.name}`} className={input} value={local.reason} placeholder="Record why this decision is right" onChange={e => setDecisions({ ...decisions, [row.studentId]: { ...local, reason: e.target.value } })} />
                      </label>
                      <label className={label}>Fee clearance waiver reason, if any
                        <input aria-label={`Clearance waiver for ${row.name}`} className={input} value={local.waiver} placeholder="Only if certificate should release with balance" onChange={e => setDecisions({ ...decisions, [row.studentId]: { ...local, waiver: e.target.value } })} />
                      </label>
                      <button type="button" disabled={save.isPending} onClick={() => save.mutate({ ...selection, studentId: row.studentId, decision: local.decision, reason: local.reason, clearanceWaiverReason: local.waiver })} className="min-h-11 self-end rounded-xl bg-[#17382e] px-4 text-xs font-bold text-white disabled:opacity-50">
                        Save decision
                      </button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </div>
        </>
      ) : null}
    </section>
  );
}
