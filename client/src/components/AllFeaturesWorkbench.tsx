import { trpc } from "@/lib/trpc";
import { AdminControlWorkbench } from "@/components/AdminControlWorkbench";
import { loadOfflineQueue, queueOfflineItem, saveOfflineQueue, type OfflineItem, type OfflineKind } from "@/lib/offlineQueue";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const input = "min-h-11 w-full min-w-0 rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const btn = "min-h-11 rounded-xl bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const card = "min-w-0 rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6";
const note = "mt-1 text-xs leading-5 text-[#68776e]";

function Section({ title, children, hint }: { title: string; hint: string; children: React.ReactNode }) {
  return <section className={card}><h3 className="font-bold text-[#17382e]">{title}</h3><p className={note}>{hint}</p><div className="mt-4 grid gap-3">{children}</div></section>;
}
const err = (e: { message: string }) => toast.error(e.message);

export function AllFeaturesWorkbench({ schoolId, role }: { schoolId: number; role?: string }) {
  const overview = trpc.nsos.ops.overview.useQuery({ schoolId });
  const group = trpc.nsos.ops.groupSummary.useQuery({ schoolId });
  const tickets = trpc.nsos.ops.list.useQuery({ schoolId, kind: "support_ticket" });
  const [f, setF] = useState<Record<string, string>>({});
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const num = (k: string) => Number(f[k] || 0);
  const refresh = () => { void overview.refetch(); void group.refetch(); void tickets.refetch(); };
  const done = (msg: string) => () => { toast.success(msg); refresh(); };
  const [cbtQuestions, setCbtQuestions] = useState<Array<{ id: string; prompt: string; options: string[]; topic?: string }>>([]);
  const [cbtAnswers, setCbtAnswers] = useState<Record<string, number>>({});
  const [cbtResult, setCbtResult] = useState<{ correct: number; total: number; percentage: number; expired: boolean } | null>(null);
  const [cbtSubmitted, setCbtSubmitted] = useState(false);

  const feeAccount = trpc.nsos.ops.feeAccount.useMutation({ onSuccess: r => { toast.success(`Reference ${r.reference}. Synthetic only, no live collection.`); refresh(); }, onError: err });
  const consent = trpc.nsos.ops.recordConsent.useMutation({ onSuccess: done("Consent recorded."), onError: err });
  const queueMsg = trpc.nsos.ops.queueMessage.useMutation({ onSuccess: r => { toast.success(`Queued. Dispatch: ${r.dispatch}. Nothing sent.`); refresh(); }, onError: err });
  const cbt = trpc.nsos.ops.createCbtExam.useMutation({ onSuccess: r => { setF({ ...f, examId: r.examId }); toast.success(`CBT mock ready with ${r.questionCount} questions.`); refresh(); }, onError: err });
  const cbtStart = trpc.nsos.ops.startCbtAttempt.useMutation({ onSuccess: r => { setF(prev => ({ ...prev, attemptId: r.attemptId })); setCbtQuestions(r.questions); setCbtAnswers({}); setCbtResult(null); setCbtSubmitted(false); toast.success(`Attempt started. ${r.durationMinutes} minutes, answer keys hidden.`); }, onError: err });
  const cbtSubmit = trpc.nsos.ops.submitCbtAttempt.useMutation({ onSuccess: r => { setCbtSubmitted(true); setCbtResult({ correct: r.correct, total: r.total, percentage: r.percentage, expired: r.expired }); toast.success(`Auto-marked: ${r.correct}/${r.total} (${r.percentage}%).${r.expired ? " Submitted after the time limit." : ""}`); refresh(); }, onError: err });
  const timetable = trpc.nsos.ops.createTimetableEntry.useMutation({ onSuccess: r => { toast[r.created ? "success" : "error"](r.created ? "Timetable entry saved, clash free." : `Clash: ${r.clashes.map(c => c.detail).join(" ")}`); refresh(); }, onError: err });
  const payroll = trpc.nsos.ops.payrollPreview.useMutation({ onSuccess: r => { setF({ ...f, payrollId: r.recordId }); toast.success(`Payslip preview net NGN ${r.net.toLocaleString()}. Estimate only, no payout.`); refresh(); }, onError: err });
  const payrollApprove = trpc.nsos.ops.payrollApprove.useMutation({ onSuccess: done("Payroll approved for records. No payout made."), onError: err });
  const route = trpc.nsos.ops.transportRoute.useMutation({ onSuccess: r => { setF({ ...f, routeId: r.routeId }); toast.success("Transport route saved. No GPS claim."); refresh(); }, onError: err });
  const transportLog = trpc.nsos.ops.transportLog.useMutation({ onSuccess: r => { toast[r.record ? "success" : "error"](r.record ? "Transport event recorded." : "Held: pupil is not on this route. Call guardian."); refresh(); }, onError: err });
  const campus = trpc.nsos.ops.campus.useMutation({ onSuccess: done("Campus added to this institution."), onError: err });
  const setPin = trpc.nsos.ops.setPickupPin.useMutation({ onSuccess: done("Pickup PIN hash saved. Raw PIN never stored."), onError: err });
  const verifyPin = trpc.nsos.ops.verifyPickupPin.useMutation({ onSuccess: r => toast[r.release ? "success" : "error"](r.release ? "PIN verified. Release and log." : "Hold child and call guardian."), onError: err });
  const deletion = trpc.nsos.ops.deletionRequest.useMutation({ onSuccess: r => { setF({ ...f, deletionId: r.requestId }); toast.success("Deletion request recorded for approval and legal review."); refresh(); }, onError: err });
  const remarks = trpc.nsos.ops.reportRemarks.useMutation({ onSuccess: r => { toast.success(`Remarks saved. Affective: ${r.affectiveRemark} Psychomotor: ${r.psychomotorRemark}`); refresh(); }, onError: err });
  const ticket = trpc.nsos.ops.supportTicket.useMutation({ onSuccess: done("Support ticket opened in app."), onError: err });
  const ticketStatus = trpc.nsos.ops.supportTicketStatus.useMutation({ onSuccess: done("Ticket updated."), onError: err });
  const drill = trpc.nsos.ops.restoreDrill.useMutation({ onSuccess: r => { toast.success(`Restore drill passed. Checksum ${r.checksum.slice(0, 12)}..., rollback proved.`); refresh(); }, onError: err });

  const [offline, setOffline] = useState<OfflineItem[]>([]);
  useEffect(() => { setOffline(loadOfflineQueue()); }, []);
  const addOffline = (kind: OfflineKind) => {
    const entityKey = f.offlineEntity || `${kind}-demo`;
    const result = queueOfflineItem(offline, { kind, entityKey, payload: { value: f.offlineValue || "present", at: new Date().toISOString() } });
    setOffline(result.queue); saveOfflineQueue(result.queue);
    toast.success(result.outcome === "duplicate_ignored" ? "Already queued. Duplicate ignored." : result.outcome === "conflict_flagged" ? "Conflict flagged for review before sync." : "Saved on this device. It survives restart.");
  };

  return <div className="grid min-w-0 gap-5">
    <section className={card} aria-label="Operations plus overview">
      <h2 className="text-xl font-bold text-[#17382e]">Operations Plus</h2>
      <p className={note}>Fees references, parent messaging queue, offline work, CBT mocks, timetable clashes, payroll preview, transport, campuses, pickup PIN, privacy workflow, report remarks, support and restore drill. Provider sending, live collection, payout and GPS stay gated and are labelled honestly.</p>
      {overview.data && <div className="mt-4 flex flex-wrap gap-2">{Object.entries(overview.data.byKind).map(([k, v]) => <span key={k} className="rounded-full bg-[#eef6f0] px-3 py-1 text-xs font-semibold text-[#24493a]">{k}: {v}</span>)}{!Object.keys(overview.data.byKind).length && <span className="text-sm text-[#68776e]">No operations records yet. Create the first one below.</span>}</div>}
      {group.data && <p className="mt-3 text-sm text-[#40554b]">Institution: {group.data.institution.students} pupils, collected NGN {group.data.institution.collected.toLocaleString()} of NGN {group.data.institution.invoiced.toLocaleString()} invoiced. Campuses: {group.data.campuses.length ? group.data.campuses.map(c => `${c.name} (${c.taggedRecords})`).join(", ") : "none added yet"}.</p>}
    </section>

    {(role === "owner" || role === "admin") && <AdminControlWorkbench schoolId={schoolId} />}

    <div className="grid min-w-0 gap-5 xl:grid-cols-2">
      <Section title="Fees reference and synthetic webhook" hint="Issue a pupil payment reference. Live virtual accounts and collection need an approved provider. Webhook events are synthetic, signature checked, replay safe, and never post to the ledger.">
        <div className="grid gap-3 sm:grid-cols-2"><input aria-label="Fee pupil ID" className={input} placeholder="Pupil ID" inputMode="numeric" value={f.feeStudent ?? ""} onChange={set("feeStudent")} /><input aria-label="Fee invoice ID" className={input} placeholder="Invoice ID (optional)" inputMode="numeric" value={f.feeInvoice ?? ""} onChange={set("feeInvoice")} /></div>
        <button className={btn} disabled={!f.feeStudent} onClick={() => feeAccount.mutate({ schoolId, studentId: num("feeStudent"), invoiceId: f.feeInvoice ? num("feeInvoice") : undefined })}>Issue payment reference</button>
      </Section>

      <Section title="WhatsApp and SMS queue with consent" hint="Record guardian consent or opt out first. Messages queue with an approved template. Sending is disabled without provider credentials, so nothing is ever faked as sent.">
        <div className="grid gap-3 sm:grid-cols-2"><input aria-label="Guardian ID" className={input} placeholder="Guardian ID" inputMode="numeric" value={f.guardian ?? ""} onChange={set("guardian")} />
        <select aria-label="Message channel" className={input} value={f.channel ?? "whatsapp"} onChange={set("channel")}><option value="whatsapp">WhatsApp</option><option value="sms">SMS</option></select></div>
        <div className="flex flex-wrap gap-2">
          <button className={btn} disabled={!f.guardian} onClick={() => consent.mutate({ schoolId, guardianId: num("guardian"), channel: (f.channel ?? "whatsapp") as "whatsapp" | "sms", consent: true, optedOut: false, purpose: "Private school updates" })}>Record consent</button>
          <button className={btn} disabled={!f.guardian} onClick={() => consent.mutate({ schoolId, guardianId: num("guardian"), channel: (f.channel ?? "whatsapp") as "whatsapp" | "sms", consent: false, optedOut: true, purpose: "Opted out" })}>Record opt out</button>
          <button className={btn} disabled={!f.guardian} onClick={() => queueMsg.mutate({ schoolId, guardianId: num("guardian"), channel: (f.channel ?? "whatsapp") as "whatsapp" | "sms", template: "absence_alert", vars: { guardian: "Guardian", student: "your ward", school: "the school" } })}>Queue absence alert</button>
        </div>
      </Section>

      <Section title="Offline queue on this device" hint="Attendance, scores, pickup and fee lookups save on the device, survive restart, ignore duplicates, and flag conflicts before sync.">
        <div className="grid gap-3 sm:grid-cols-2"><input aria-label="Offline entity" className={input} placeholder="Entity e.g. class-3-2026-12-24" value={f.offlineEntity ?? ""} onChange={set("offlineEntity")} /><input aria-label="Offline value" className={input} placeholder="Value e.g. present" value={f.offlineValue ?? ""} onChange={set("offlineValue")} /></div>
        <div className="flex flex-wrap gap-2">{(["attendance", "score", "pickup", "fee_lookup"] as OfflineKind[]).map(k => <button key={k} className={btn} onClick={() => addOffline(k)}>Queue {k.replace("_", " ")}</button>)}</div>
        <ul className="grid gap-2" aria-label="Offline queue">{offline.length ? offline.map(i => <li key={i.idempotencyKey} className="rounded-lg bg-[#f7faf7] p-3 text-sm break-words">{i.kind} · {i.entityKey} · {i.status} · {new Date(i.queuedAt).toLocaleString()}</li>) : <li className="text-sm text-[#68776e]">Queue is empty on this device.</li>}</ul>
        {!!offline.length && <button className={btn} onClick={() => { setOffline([]); saveOfflineQueue([]); }}>Clear device queue after sync review</button>}
      </Section>

      <Section title="CBT internal mock" hint="Question bank, pupil attempt and auto marking. Internal school mock only, never an official WAEC, NECO or JAMB platform. Answer keys are never sent to the attempt screen. There is no countdown timer or autosave yet.">
        <div className="grid gap-3 sm:grid-cols-2"><input aria-label="CBT title" className={input} placeholder="Mock title" value={f.cbtTitle ?? ""} onChange={set("cbtTitle")} /><input aria-label="CBT pupil ID" className={input} placeholder="Pupil ID" inputMode="numeric" value={f.cbtStudent ?? ""} onChange={set("cbtStudent")} /></div>
        <div className="flex flex-wrap gap-2">
          <button className={btn} onClick={() => cbt.mutate({ schoolId, title: f.cbtTitle || "Internal mock", subject: "General", durationMinutes: 30, questions: [{ id: "q1", prompt: "What is 2 + 2?", options: ["3", "4", "5"], correctIndex: 1, topic: "Number" }, { id: "q2", prompt: "Capital of Nigeria?", options: ["Lagos", "Abuja", "Kano"], correctIndex: 1, topic: "Geography" }] })}>Create sample mock</button>
          <button className={btn} disabled={!f.examId || !f.cbtStudent || cbtStart.isPending} onClick={() => cbtStart.mutate({ schoolId, examId: f.examId, studentId: num("cbtStudent") })}>Start attempt</button>
          <button className={btn} disabled={!f.attemptId || !cbtQuestions.length || cbtSubmitted || cbtSubmit.isPending} onClick={() => cbtSubmit.mutate({ schoolId, attemptId: f.attemptId, answers: cbtAnswers })}>{cbtSubmitted ? "Submitted" : cbtSubmit.isPending ? "Submitting..." : "Submit answers"}</button>
        </div>
        {f.examId && <p className="text-xs break-all">Exam ID: {f.examId}</p>}
        {!!cbtQuestions.length && <div className="grid gap-4">
          <p className="text-sm font-semibold text-[#24493a]" aria-live="polite">Answered {Object.keys(cbtAnswers).length} of {cbtQuestions.length} questions.</p>
          {cbtQuestions.map((q, qi) => <fieldset key={q.id} className="grid gap-2 rounded-xl bg-[#f7faf7] p-4" disabled={cbtSubmitted || cbtSubmit.isPending}>
            <legend className="float-left mb-2 text-sm font-bold text-[#17382e]">{qi + 1}. {q.prompt}{q.topic ? <span className="ml-2 text-xs font-semibold text-[#68776e]">{q.topic}</span> : null}</legend>
            <div className="clear-both grid gap-2">
              {q.options.map((option, oi) => <label key={oi} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm ${cbtAnswers[q.id] === oi ? "border-[#0f5c4f] bg-[#eef6f0] font-bold text-[#17382e]" : "border-[#dfe5df] bg-white text-[#40554b]"}`}>
                <input type="radio" name={`cbt-${q.id}`} checked={cbtAnswers[q.id] === oi} onChange={() => setCbtAnswers(prev => ({ ...prev, [q.id]: oi }))} />
                <span>{option}</span>
              </label>)}
            </div>
          </fieldset>)}
        </div>}
        {cbtResult && <p className="rounded-xl bg-[#eef6f0] p-4 text-sm font-bold text-[#17382e]" role="status">Result: {cbtResult.correct} of {cbtResult.total} correct ({cbtResult.percentage}%).{cbtResult.expired ? " This attempt was submitted after the time limit, so it is marked expired." : ""}</p>}
      </Section>

      <Section title="Timetable clash check" hint="Teacher, class and room clashes are checked before saving. A clashing lesson is refused with the reason.">
        <div className="grid gap-3 sm:grid-cols-3"><input aria-label="Timetable class ID" className={input} placeholder="Class ID" value={f.ttClass ?? ""} onChange={set("ttClass")} /><input aria-label="Timetable subject ID" className={input} placeholder="Subject ID" value={f.ttSubject ?? ""} onChange={set("ttSubject")} /><input aria-label="Timetable teacher ID" className={input} placeholder="Teacher staff ID" value={f.ttTeacher ?? ""} onChange={set("ttTeacher")} />
        <select aria-label="Timetable day" className={input} value={f.ttDay ?? "monday"} onChange={set("ttDay")}><option value="monday">Monday</option><option value="tuesday">Tuesday</option><option value="wednesday">Wednesday</option><option value="thursday">Thursday</option><option value="friday">Friday</option></select>
        <input aria-label="Timetable start" type="time" className={input} value={f.ttStart ?? "08:00"} onChange={set("ttStart")} /><input aria-label="Timetable end" type="time" className={input} value={f.ttEnd ?? "09:00"} onChange={set("ttEnd")} /></div>
        <input aria-label="Timetable room" className={input} placeholder="Room e.g. Room 4" value={f.ttRoom ?? ""} onChange={set("ttRoom")} />
        <button className={btn} disabled={!f.ttClass || !f.ttSubject} onClick={() => timetable.mutate({ schoolId, classId: num("ttClass"), subjectId: num("ttSubject"), teacherId: f.ttTeacher ? num("ttTeacher") : undefined, dayOfWeek: (f.ttDay ?? "monday") as any, startsAt: f.ttStart ?? "08:00", endsAt: f.ttEnd ?? "09:00", room: f.ttRoom || undefined })}>Check clashes and save</button>
      </Section>

      <Section title="Payroll payslip preview and approval" hint="PAYE and pension estimate with approval state. No payout, bank file, tax filing or pension remittance is made.">
        <div className="grid gap-3 sm:grid-cols-3"><input aria-label="Payroll staff ID" className={input} placeholder="Staff ID" value={f.payStaff ?? ""} onChange={set("payStaff")} /><input aria-label="Payroll period" className={input} placeholder="Period e.g. 2026-12" value={f.payPeriod ?? ""} onChange={set("payPeriod")} /><input aria-label="Gross monthly pay" className={input} placeholder="Gross monthly NGN" inputMode="numeric" value={f.payGross ?? ""} onChange={set("payGross")} /></div>
        <div className="flex flex-wrap gap-2"><button className={btn} disabled={!f.payStaff || !f.payGross} onClick={() => payroll.mutate({ schoolId, staffId: num("payStaff"), periodLabel: f.payPeriod || "2026-12", grossMonthly: num("payGross") })}>Preview payslip</button>
        <button className={btn} disabled={!f.payrollId} onClick={() => payrollApprove.mutate({ schoolId, recordId: f.payrollId })}>Approve payslip</button></div>
      </Section>

      <Section title="Transport routes and pickup log" hint="Vehicle, driver, stops and pupil pickup or dropoff log. No GPS or ETA claim. A pupil not on the route is held and the guardian is called.">
        <div className="grid gap-3 sm:grid-cols-2"><input aria-label="Route name" className={input} placeholder="Route name" value={f.routeName ?? ""} onChange={set("routeName")} /><input aria-label="Vehicle" className={input} placeholder="Vehicle" value={f.vehicle ?? ""} onChange={set("vehicle")} /><input aria-label="Driver" className={input} placeholder="Driver name" value={f.driver ?? ""} onChange={set("driver")} /><input aria-label="Transport pupil ID" className={input} placeholder="Pupil ID" value={f.transportStudent ?? ""} onChange={set("transportStudent")} /></div>
        <div className="flex flex-wrap gap-2">
          <button className={btn} disabled={!f.routeName || !f.transportStudent} onClick={() => route.mutate({ schoolId, name: f.routeName, vehicle: f.vehicle || "School bus", driverName: f.driver || "Driver", stops: ["School gate", "Main stop"], studentIds: [num("transportStudent")] })}>Create route</button>
          <button className={btn} disabled={!f.routeId || !f.transportStudent} onClick={() => transportLog.mutate({ schoolId, routeId: f.routeId, studentId: num("transportStudent"), event: "pickup", stop: "Main stop" })}>Log pickup</button>
          <button className={btn} disabled={!f.routeId || !f.transportStudent} onClick={() => transportLog.mutate({ schoolId, routeId: f.routeId, studentId: num("transportStudent"), event: "dropoff", stop: "School gate" })}>Log dropoff</button>
        </div>
      </Section>

      <Section title="Multi campus and group summary" hint="Campuses live inside this institution tenant with campus scoped operational records and a group summary above.">
        <div className="grid gap-3 sm:grid-cols-2"><input aria-label="Campus name" className={input} placeholder="Campus name" value={f.campusName ?? ""} onChange={set("campusName")} /><input aria-label="Campus location" className={input} placeholder="Location" value={f.campusLocation ?? ""} onChange={set("campusLocation")} /></div>
        <button className={btn} disabled={!f.campusName} onClick={() => campus.mutate({ schoolId, name: f.campusName, location: f.campusLocation || undefined })}>Add campus</button>
      </Section>

      <Section title="Pickup PIN and photo custody" hint="Only a salted PIN hash is stored, never the raw PIN. Photo reference and consent are recorded as custody metadata. Every release or hold is audit logged.">
        <div className="grid gap-3 sm:grid-cols-2"><input aria-label="Pickup pupil ID" className={input} placeholder="Pupil ID" value={f.pickupStudent ?? ""} onChange={set("pickupStudent")} /><input aria-label="Approved person" className={input} placeholder="Approved person name" value={f.pickupPerson ?? ""} onChange={set("pickupPerson")} /><input aria-label="Pickup PIN" className={input} placeholder="PIN 4 to 8 digits" inputMode="numeric" type="password" value={f.pickupPin ?? ""} onChange={set("pickupPin")} /><input aria-label="Photo reference" className={input} placeholder="Photo reference (optional)" value={f.photoRef ?? ""} onChange={set("photoRef")} /></div>
        <div className="flex flex-wrap gap-2">
          <button className={btn} disabled={!f.pickupStudent || !f.pickupPerson || !f.pickupPin} onClick={() => setPin.mutate({ schoolId, studentId: num("pickupStudent"), personName: f.pickupPerson, pin: f.pickupPin, photoReference: f.photoRef || undefined, photoConsent: Boolean(f.photoRef) })}>Save PIN hash</button>
          <button className={btn} disabled={!f.pickupStudent || !f.pickupPerson || !f.pickupPin} onClick={() => verifyPin.mutate({ schoolId, studentId: num("pickupStudent"), personName: f.pickupPerson, pin: f.pickupPin })}>Verify PIN for release</button>
        </div>
      </Section>

      <Section title="Privacy: consent, deletion and retention" hint="Deletion requests move request, approve, then synthetic anonymisation proof. Real deletion stays gated by legal review and owner confirmation. Nothing is auto deleted.">
        <div className="grid gap-3 sm:grid-cols-2"><input aria-label="Deletion pupil ID" className={input} placeholder="Pupil ID" value={f.deletionStudent ?? ""} onChange={set("deletionStudent")} /><input aria-label="Deletion reason" className={input} placeholder="Reason" value={f.deletionReason ?? ""} onChange={set("deletionReason")} /></div>
        <button className={btn} disabled={!f.deletionStudent} onClick={() => deletion.mutate({ schoolId, subjectType: "student", subjectId: num("deletionStudent"), reason: f.deletionReason || "Guardian request recorded in school office" })}>Record deletion request</button>
        {f.deletionId && <p className="text-xs break-all">Request ID: {f.deletionId}. Approval and synthetic execution are available to authorised staff through the privacy workflow.</p>}
      </Section>

      <Section title="Report remarks, absent and exempt" hint="Affective and psychomotor traits with remarks. Absent and exempt scores are excluded from averages and shown separately, never counted as zero.">
        <div className="grid gap-3 sm:grid-cols-2"><input aria-label="Remarks pupil ID" className={input} placeholder="Pupil ID" value={f.remarkStudent ?? ""} onChange={set("remarkStudent")} /><input aria-label="Remarks term" className={input} placeholder="Term e.g. First Term" value={f.remarkTerm ?? ""} onChange={set("remarkTerm")} /></div>
        <button className={btn} disabled={!f.remarkStudent} onClick={() => remarks.mutate({ schoolId, studentId: num("remarkStudent"), termLabel: f.remarkTerm || "First Term", affective: { punctuality: 5, neatness: 4, honesty: 5, cooperation: 4 }, psychomotor: { handwriting: 4, sports: 3, drawing: 4 }, scores: [{ score: 80, maximumScore: 100, status: "present" }, { score: null, maximumScore: 100, status: "absent" }, { score: null, maximumScore: 100, status: "exempt" }] })}>Save sample remarks</button>
      </Section>

      <Section title="In app support tickets" hint="Create, list, prioritise and update support tickets inside School OS instead of relying on email.">
        <input aria-label="Ticket title" className={input} placeholder="Ticket title" value={f.ticketTitle ?? ""} onChange={set("ticketTitle")} />
        <textarea aria-label="Ticket details" className={input} placeholder="What do you need help with?" value={f.ticketBody ?? ""} onChange={set("ticketBody")} />
        <select aria-label="Ticket priority" className={input} value={f.ticketPriority ?? "normal"} onChange={set("ticketPriority")}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select>
        <button className={btn} disabled={!f.ticketTitle || !f.ticketBody} onClick={() => ticket.mutate({ schoolId, title: f.ticketTitle, body: f.ticketBody, priority: (f.ticketPriority ?? "normal") as any })}>Open ticket</button>
        <ul className="grid gap-2">{(tickets.data ?? []).slice(0, 8).map(t => <li key={t.recordId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f7faf7] p-3 text-sm"><span className="min-w-0 break-words">{String(t.payload.title)} · {String(t.payload.priority)} · {String(t.payload.status)}</span><button className={btn} onClick={() => ticketStatus.mutate({ schoolId, ticketId: t.recordId, status: t.payload.status === "resolved" ? "closed" : "resolved" })}>{t.payload.status === "resolved" ? "Close" : "Resolve"}</button></li>)}</ul>
      </Section>

      <Section title="Restore drill proof" hint="Synthetic export, import, SHA-256 checksum, tamper rejection and rollback proof. Production restore still needs its scheduled infrastructure drill.">
        <button className={btn} onClick={() => drill.mutate({ schoolId, rows: [{ id: 1, name: "Synthetic Pupil One", className: "Primary 4" }, { id: 2, name: "Synthetic Pupil Two", className: "Primary 5" }] })}>Run synthetic restore drill</button>
      </Section>
    </div>
  </div>;
}
