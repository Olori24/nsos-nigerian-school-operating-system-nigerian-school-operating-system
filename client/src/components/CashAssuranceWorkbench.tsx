import { useMemo, useState, type FormEvent } from "react";
import { AlertTriangle, BadgeCheck, CircleDollarSign, FileClock, HandCoins, ShieldCheck } from "@/components/icons";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { FeeDebtorCentre } from "@/components/FeeDebtorCentre";
import { InstalmentPlans } from "@/components/InstalmentPlans";

const inputClass = "h-10 w-full rounded-lg border border-[#dde7e4] bg-white px-3 text-sm text-[#125941] outline-none transition focus:border-[#0f5c4f]";
const selectClass = inputClass;

const currency = (amount: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount || 0);

function LabelledField({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="grid gap-1.5"><span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#53698c]">{label}</span>{children}</label>;
}

function Tone({ children, tone = "neutral" }: { children: React.ReactNode; tone?: "neutral" | "good" | "warn" | "danger" }) {
  const tones = { neutral: "bg-[#ebf5f2] text-[#445674]", good: "bg-[#e7f5f0] text-[#176145]", warn: "bg-[#fff4dc] text-[#956821]", danger: "bg-[#fee9e7] text-[#a44738]" };
  return <span className={`inline-flex rounded-full px-2 py-1 text-[10px] font-semibold capitalize ${tones[tone]}`}>{children}</span>;
}

export function CashAssuranceWorkbench({ schoolId, invoices, payments, students, onDone }: { schoolId: number; invoices: any[]; payments: any[]; students: any[]; onDone: () => void }) {
  const utils = trpc.useUtils();
  const data = trpc.nsos.cashAssurance.list.useQuery({ schoolId });
  const reminderPolicies = trpc.nsos.cashAssurance.listReminderPolicies.useQuery({ schoolId });
  const reminderRuns = trpc.nsos.cashAssurance.listReminderRuns.useQuery({ schoolId });
  const [policyName, setPolicyName] = useState("Overdue invoice follow-up");
  const [policyStatus, setPolicyStatus] = useState<"draft" | "active">("draft");
  const [policyTrigger, setPolicyTrigger] = useState<"invoice_due" | "overdue" | "promise_due" | "evidence_received">("overdue");
  const [policyChannel, setPolicyChannel] = useState<"in_app" | "email" | "sms" | "whatsapp">("in_app");
  const [policyTemplate, setPolicyTemplate] = useState("Please contact your school finance office about an outstanding invoice. This is a reminder only, not a payment receipt.");
  const [quietHoursStart, setQuietHoursStart] = useState("20:00");
  const [quietHoursEnd, setQuietHoursEnd] = useState("08:00");
  const [selectedPolicyId, setSelectedPolicyId] = useState("");
  const [invoiceId, setInvoiceId] = useState("");
  const [priority, setPriority] = useState<"low" | "normal" | "high" | "urgent">("normal");
  const [selectedCaseId, setSelectedCaseId] = useState("");
  const [action, setAction] = useState<"promise" | "evidence" | "dispute">("promise");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState("");
  const [source, setSource] = useState<"manual_receipt" | "bank_reference" | "provider_event" | "other">("bank_reference");
  const [reference, setReference] = useState("");

  const refresh = async () => {
    await Promise.all([
      utils.nsos.cashAssurance.list.invalidate({ schoolId }),
      utils.nsos.cashAssurance.listReminderPolicies.invalidate({ schoolId }),
      utils.nsos.cashAssurance.listReminderRuns.invalidate({ schoolId }),
    ]);
    onDone();
  };
  const openCase = trpc.nsos.cashAssurance.openCase.useMutation({ onSuccess: async () => { toast.success("Cash Assurance case opened. No ledger record was changed."); setInvoiceId(""); await refresh(); }, onError: error => toast.error(error.message) });
  const promise = trpc.nsos.cashAssurance.recordPromise.useMutation({ onSuccess: async () => { toast.success("Payment promise recorded for finance follow-up."); setAmount(""); setNote(""); await refresh(); }, onError: error => toast.error(error.message) });
  const evidence = trpc.nsos.cashAssurance.submitEvidence.useMutation({ onSuccess: async () => { toast.success("Payment evidence submitted for review. It has not changed the ledger."); setAmount(""); setReference(""); setNote(""); await refresh(); }, onError: error => toast.error(error.message) });
  const dispute = trpc.nsos.cashAssurance.recordDispute.useMutation({ onSuccess: async () => { toast.success("Dispute recorded. Follow-up remains paused until resolved."); setNote(""); await refresh(); }, onError: error => toast.error(error.message) });
  const resolveDispute = trpc.nsos.cashAssurance.resolveDispute.useMutation({ onSuccess: async () => { toast.success("Dispute resolved and case returned to active review."); await refresh(); }, onError: error => toast.error(error.message) });
  const reviewEvidence = trpc.nsos.cashAssurance.reviewEvidence.useMutation({ onSuccess: async () => { toast.success("Evidence review recorded. Ledger records remain unchanged."); await refresh(); }, onError: error => toast.error(error.message) });
  const saveReminderPolicy = trpc.nsos.cashAssurance.saveReminderPolicy.useMutation({ onSuccess: async () => { toast.success("Reminder policy saved. All reminders still require finance approval."); await refresh(); }, onError: error => toast.error(error.message) });
  const proposeReminder = trpc.nsos.cashAssurance.proposeReminder.useMutation({ onSuccess: async result => { toast.success(result.duplicate ? "A proposal already exists for this case, policy and day." : "Reminder proposal created. No message was sent."); await refresh(); }, onError: error => toast.error(error.message) });
  const approveReminder = trpc.nsos.cashAssurance.approveReminder.useMutation({ onSuccess: async () => { toast.success("Approval recorded. Dispatch is not enabled."); await refresh(); }, onError: error => toast.error(error.message) });
  const cancelReminder = trpc.nsos.cashAssurance.cancelReminder.useMutation({ onSuccess: async () => { toast.success("Reminder proposal cancelled."); await refresh(); }, onError: error => toast.error(error.message) });
  const archiveReminderPolicy = trpc.nsos.cashAssurance.archiveReminderPolicy.useMutation({ onSuccess: async () => { toast.success("Reminder policy archived."); await refresh(); }, onError: error => toast.error(error.message) });
  const queueTodaysReminders = trpc.nsos.cashAssurance.queueTodaysReminders.useMutation({ onSuccess: async result => { toast.success(`Reminder queue ready: ${result.proposalsCreated} new proposals, ${result.casesOpened} cases opened, ${result.duplicates} already queued today, ${result.skippedPaused} paused skipped. Approve proposals below, nothing was sent.`); await refresh(); }, onError: error => toast.error(error.message) });

  const eligibleInvoices = useMemo(() => invoices.filter(invoice => invoice.status !== "void" && Number(invoice.total) - Number(invoice.amountPaid) > 0.009), [invoices]);
  const selectedInvoice = eligibleInvoices.find(item => String(item.id) === invoiceId);
  const selectedCase = data.data?.cases?.find((item: any) => String(item.id) === selectedCaseId);
  const linkedInvoice = selectedCase?.invoices?.[0];
  const studentName = (studentId: number) => {
    const student = students.find(item => item.id === studentId);
    return student ? `${student.firstName} ${student.lastName}` : `Student #${studentId}`;
  };

  const submitCase = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedInvoice) return toast.error("Select an outstanding invoice.");
    openCase.mutate({ schoolId, invoiceId: selectedInvoice.id, studentId: selectedInvoice.studentId, priority });
  };
  const submitAction = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedCase || !linkedInvoice) return toast.error("Select a linked Cash Assurance case.");
    if (action === "promise") promise.mutate({ schoolId, caseId: selectedCase.id, promisedAmount: Number(amount), promisedOn: date, note: note || undefined });
    if (action === "evidence") evidence.mutate({ schoolId, caseId: selectedCase.id, invoiceId: linkedInvoice.id, amountClaimed: Number(amount), source, providerReference: reference || undefined, note: note || undefined });
    if (action === "dispute") dispute.mutate({ schoolId, caseId: selectedCase.id, note });
  };

  const dashboard = data.data?.dashboard;
  const reviewableEvidence = data.data?.paymentEvidence?.filter((item: any) => item.status === "submitted" || item.status === "under_review") ?? [];

  return <section className="grid gap-5" aria-label="Cash Assurance control workbench">
    <div className="rounded-lg border border-[#c9e5dc] bg-[#f5fbf9] p-5 sm:p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-md bg-[#0f5c4f] text-white"><ShieldCheck className="h-4 w-4" /></span><div><p className="text-sm font-semibold text-[#104c38]">Cash Assurance</p><p className="mt-0.5 text-xs text-[#4b5f7f]">Controlled finance follow-up. Cases and evidence never post a payment or change an invoice.</p></div></div></div><Tone tone="good">Ledger-protected</Tone></div></div>

    {data.isLoading ? <div className="rounded-lg border border-[#deebe7] bg-white p-6 text-sm text-[#576e93]">Loading Cash Assurance controls…</div> : data.error ? <div className="rounded-lg border border-[#f0c9c3] bg-[#fff5f3] p-5 text-sm text-[#914939]">Cash Assurance could not be loaded: {data.error.message}</div> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Metric icon={CircleDollarSign} label="Outstanding" value={currency(dashboard?.outstanding ?? 0)} detail="Across issued invoices" tone="pine" />
        <Metric icon={AlertTriangle} label="Overdue" value={currency(dashboard?.overdue ?? 0)} detail="Requires finance attention" tone="gold" />
        <Metric icon={HandCoins} label="Active cases" value={String(dashboard?.activeCases ?? 0)} detail="Controlled follow-up" tone="sky" />
        <Metric icon={BadgeCheck} label="Priority cases" value={String(dashboard?.highPriorityCases ?? 0)} detail="High or urgent" tone="rose" />
        <Metric icon={FileClock} label="Evidence review" value={String(dashboard?.evidenceUnderReview ?? 0)} detail="No payment posted yet" tone="sage" />
      </div>

      {data.data?.debtorCentre && <FeeDebtorCentre centre={data.data.debtorCentre} opening={openCase.isPending} queueing={queueTodaysReminders.isPending} onQueueReminders={() => queueTodaysReminders.mutate({ schoolId })} onOpenCase={debtor => { if (debtor.largestInvoice) openCase.mutate({ schoolId, invoiceId: debtor.largestInvoice.id, studentId: debtor.studentId, priority: debtor.overdueDays > 60 ? "urgent" : debtor.overdueDays > 30 ? "high" : "normal" }); }} />}
      <div id="feature-instalment-plans"><InstalmentPlans schoolId={schoolId} cases={data.data?.cases ?? []} promises={data.data?.promises ?? []} studentName={studentName} onSaved={refresh} /></div>

      <div className="grid gap-5 xl:grid-cols-[.85fr_1.15fr]"><div className="rounded-lg border border-[#deebe7] bg-white p-5"><p className="text-sm font-semibold text-[#125941]">Open a controlled case</p><p className="mt-1 text-xs leading-5 text-[#5b739a]">Link one outstanding invoice to a finance follow-up case. This does not edit the invoice, balance, or receipt history.</p><form onSubmit={submitCase} className="mt-5 grid gap-3"><LabelledField label="Outstanding invoice"><select required className={selectClass} value={invoiceId} onChange={event => setInvoiceId(event.target.value)}><option value="">Select invoice</option>{eligibleInvoices.map(invoice => <option key={invoice.id} value={invoice.id}>{invoice.invoiceNo} · {studentName(invoice.studentId)} · {currency(Number(invoice.total) - Number(invoice.amountPaid))}</option>)}</select></LabelledField><LabelledField label="Follow-up priority"><select className={selectClass} value={priority} onChange={event => setPriority(event.target.value as typeof priority)}><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="urgent">Urgent</option></select></LabelledField><button disabled={openCase.isPending} className="mt-1 rounded-md bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60">{openCase.isPending ? "Opening case…" : "Open Cash Assurance case"}</button></form></div>

        <div className="rounded-lg border border-[#deebe7] bg-white p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-sm font-semibold text-[#125941]">Case activity</p><p className="mt-1 text-xs text-[#5b739a]">Record a promise, submit evidence for review, or pause follow-up through a documented dispute.</p></div>{selectedCase && <Tone tone={selectedCase.status === "disputed" ? "warn" : "neutral"}>{String(selectedCase.status).replaceAll("_", " ")}</Tone>}</div><div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]"><LabelledField label="Active case"><select className={selectClass} value={selectedCaseId} onChange={event => setSelectedCaseId(event.target.value)}><option value="">Select case</option>{data.data?.cases?.filter((item: any) => item.status !== "settled" && item.status !== "closed").map((item: any) => <option key={item.id} value={item.id}>#{item.id} · {studentName(item.studentId)} · {currency(item.outstanding)} · {item.status}</option>)}</select></LabelledField><div className="flex flex-wrap gap-1 self-end"><button type="button" onClick={() => setAction("promise")} className={`rounded-lg px-2.5 py-2 text-xs font-semibold ${action === "promise" ? "bg-[#0f5c4f] text-white" : "bg-[#edf7f4] text-[#506587]"}`}>Promise</button><button type="button" onClick={() => setAction("evidence")} className={`rounded-lg px-2.5 py-2 text-xs font-semibold ${action === "evidence" ? "bg-[#0f5c4f] text-white" : "bg-[#edf7f4] text-[#506587]"}`}>Evidence</button><button type="button" onClick={() => setAction("dispute")} className={`rounded-lg px-2.5 py-2 text-xs font-semibold ${action === "dispute" ? "bg-[#0f5c4f] text-white" : "bg-[#edf7f4] text-[#506587]"}`}>Dispute</button></div></div>{selectedCase && <form onSubmit={submitAction} className="mt-4 grid gap-3 rounded-md bg-[#f9fcfb] p-4"><div className="flex flex-wrap items-center justify-between gap-2"><span className="text-xs font-semibold text-[#123060]">{studentName(selectedCase.studentId)} · {linkedInvoice?.invoiceNo ?? "No linked invoice"}</span><span className="text-xs font-bold text-[#0f5c4f]">{currency(selectedCase.outstanding)}</span></div>{action !== "dispute" && <><div className="grid gap-3 sm:grid-cols-2"><LabelledField label={action === "promise" ? "Promised amount" : "Claimed amount"}><input required type="number" min="1" max={selectedCase.outstanding} className={inputClass} value={amount} onChange={event => setAmount(event.target.value)} /></LabelledField>{action === "promise" ? <LabelledField label="Promised date"><input required type="date" className={inputClass} value={date} onChange={event => setDate(event.target.value)} /></LabelledField> : <LabelledField label="Evidence source"><select className={selectClass} value={source} onChange={event => setSource(event.target.value as typeof source)}><option value="bank_reference">Bank reference</option><option value="manual_receipt">Manual receipt</option><option value="provider_event">Provider event</option><option value="other">Other</option></select></LabelledField>}</div>{action === "evidence" && <LabelledField label="Reference (optional)"><input className={inputClass} value={reference} onChange={event => setReference(event.target.value)} placeholder="Transfer or provider reference" /></LabelledField>}</>}<LabelledField label={action === "dispute" ? "Reason for pause" : "Finance note (optional)"}><textarea required={action === "dispute"} className="min-h-20 w-full rounded-lg border border-[#dde7e4] bg-white px-3 py-2 text-sm text-[#125941] outline-none focus:border-[#0f5c4f]" value={note} onChange={event => setNote(event.target.value)} /></LabelledField><button disabled={!selectedCase || promise.isPending || evidence.isPending || dispute.isPending || (selectedCase.status === "disputed" && action !== "dispute")} className="w-fit rounded-md bg-[#0d402f] px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50">{action === "promise" ? "Record promise" : action === "evidence" ? "Submit evidence for review" : "Record dispute & pause follow-up"}</button></form>}{selectedCase?.status === "disputed" && <button onClick={() => resolveDispute.mutate({ schoolId, caseId: selectedCase.id })} className="mt-3 text-xs font-semibold text-[#0f5c4f] underline underline-offset-4">Resolve dispute and return to active review</button>}</div></div>

      <section className="grid gap-4 rounded-lg border border-[#d8ece5] bg-white p-5" aria-label="Supervised reminder controls">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><p className="text-sm font-semibold text-[#125941]">Supervised reminders</p><p className="mt-1 max-w-2xl text-xs leading-5 text-[#5b739a]">Configure reminder policies, create a proposal for an active case, and record finance approval. Approval does not send a message; external dispatch is not enabled.</p></div>
          <Tone tone="warn">Approval only · No dispatch</Tone>
        </div>
        <form onSubmit={event => { event.preventDefault(); saveReminderPolicy.mutate({ schoolId, name: policyName, status: policyStatus, triggerType: policyTrigger, channel: policyChannel, template: policyTemplate, quietHoursStart, quietHoursEnd, timezone: "Africa/Lagos" }); }} className="grid gap-3 rounded-md bg-[#f7fcfa] p-4">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <LabelledField label="Policy name"><input required minLength={2} maxLength={120} className={inputClass} value={policyName} onChange={event => setPolicyName(event.target.value)} /></LabelledField>
            <LabelledField label="Trigger"><select className={selectClass} value={policyTrigger} onChange={event => setPolicyTrigger(event.target.value as typeof policyTrigger)}><option value="invoice_due">Invoice due</option><option value="overdue">Overdue invoice</option><option value="promise_due">Promise due</option><option value="evidence_received">Evidence received</option></select></LabelledField>
            <LabelledField label="Channel"><select className={selectClass} value={policyChannel} onChange={event => setPolicyChannel(event.target.value as typeof policyChannel)}><option value="in_app">In-app only</option><option value="email">Email (not connected)</option><option value="sms">SMS (not connected)</option><option value="whatsapp">WhatsApp (not connected)</option></select></LabelledField>
            <LabelledField label="Policy status"><select className={selectClass} value={policyStatus} onChange={event => setPolicyStatus(event.target.value as typeof policyStatus)}><option value="draft">Draft</option><option value="active" disabled={policyChannel !== "in_app"}>Active for proposals (in-app only)</option></select></LabelledField>
          </div>
          <LabelledField label="Message template (saved only; no outbound send)"><textarea required maxLength={2000} className="min-h-20 w-full rounded-lg border border-[#dde7e4] bg-white px-3 py-2 text-sm text-[#125941] outline-none focus:border-[#0f5c4f]" value={policyTemplate} onChange={event => setPolicyTemplate(event.target.value)} /></LabelledField>
          <div className="grid gap-3 sm:grid-cols-3">
            <LabelledField label="Quiet hours start"><input type="time" required className={inputClass} value={quietHoursStart} onChange={event => setQuietHoursStart(event.target.value)} /></LabelledField>
            <LabelledField label="Quiet hours end"><input type="time" required className={inputClass} value={quietHoursEnd} onChange={event => setQuietHoursEnd(event.target.value)} /></LabelledField>
            <div className="flex items-end"><button disabled={saveReminderPolicy.isPending} className="w-full rounded-md bg-[#0d402f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{saveReminderPolicy.isPending ? "Saving policy…" : "Save reminder policy"}</button></div>
          </div>
          <p className="text-[11px] text-[#5b739a]">Timezone is fixed to Africa/Lagos. Every reminder requires explicit finance approval, regardless of channel.</p>
        </form>
        <div className="grid gap-4 xl:grid-cols-2">
          <div className="rounded-md border border-[#e2f2ed] p-4">
            <p className="text-xs font-semibold text-[#125941]">Saved policies</p>
            {reminderPolicies.isLoading ? <p className="mt-3 text-xs text-[#5b739a]">Loading policies…</p> : reminderPolicies.error ? <p className="mt-3 text-xs text-[#a34d3d]">Policies could not be loaded.</p> : reminderPolicies.data?.length ? <div className="mt-3 grid gap-2">{reminderPolicies.data.map(policy => <div key={policy.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#f6fcfa] p-3"><div><p className="text-xs font-semibold text-[#133263]">{policy.name}</p><p className="mt-1 text-[10px] text-[#5b739a]">v{policy.templateVersion} · {policy.triggerType.replaceAll("_", " ")} · {policy.channel} · {policy.status}</p></div>{policy.status !== "archived" && <button type="button" onClick={() => archiveReminderPolicy.mutate({ schoolId, policyId: policy.id })} className="rounded-lg border border-[#dfc0bb] px-2.5 py-1.5 text-[10px] font-semibold text-[#a34d3d]">Archive</button>}</div>)}</div> : <p className="mt-3 text-xs text-[#5b739a]">No reminder policies have been saved.</p>}
          </div>
          <div className="rounded-md border border-[#e2f2ed] p-4">
            <p className="text-xs font-semibold text-[#125941]">Create a proposal</p>
            <div className="mt-3 grid gap-3">
              <LabelledField label="Active case"><select className={selectClass} value={selectedCaseId} onChange={event => setSelectedCaseId(event.target.value)}><option value="">Select a case above</option>{data.data?.cases?.filter((item: any) => item.status !== "settled" && item.status !== "closed" && item.status !== "disputed" && !item.pausedReason).map((item: any) => <option key={item.id} value={item.id}>Case #{item.id} · {studentName(item.studentId)} · {currency(item.outstanding)}</option>)}</select></LabelledField>
              <LabelledField label="Active policy"><select className={selectClass} value={selectedPolicyId} onChange={event => setSelectedPolicyId(event.target.value)}><option value="">Select active policy</option>{reminderPolicies.data?.filter(policy => policy.status === "active").map(policy => <option key={policy.id} value={policy.id}>{policy.name} · {policy.channel}</option>)}</select></LabelledField>
              <button type="button" disabled={!selectedCaseId || !selectedPolicyId || proposeReminder.isPending} onClick={() => proposeReminder.mutate({ schoolId, caseId: Number(selectedCaseId), policyId: Number(selectedPolicyId) })} className="rounded-md bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{proposeReminder.isPending ? "Creating proposal…" : "Create reminder proposal"}</button>
            </div>
          </div>
        </div>
        <div className="rounded-md border border-[#e2f2ed] p-4">
          <p className="text-xs font-semibold text-[#125941]">Approval queue</p>
          {reminderRuns.isLoading ? <p className="mt-3 text-xs text-[#5b739a]">Loading approval queue…</p> : reminderRuns.error ? <p className="mt-3 text-xs text-[#a34d3d]">Reminder queue could not be loaded.</p> : reminderRuns.data?.length ? <div className="mt-3 grid gap-2">{reminderRuns.data.map(run => <div key={run.id} className="flex flex-col gap-3 rounded-lg bg-[#f6fcfa] p-3 sm:flex-row sm:items-center sm:justify-between"><div><p className="text-xs font-semibold text-[#133263]">Run #{run.id} · Case #{run.caseId} · Policy #{run.policyId}</p><p className="mt-1 text-[10px] text-[#5b739a]">v{run.policyVersion} · {run.channel} · {run.status} · {new Date(run.createdAt).toLocaleString("en-NG", { timeZone: "Africa/Lagos" })}</p></div><div className="flex flex-wrap gap-2">{run.status === "proposed" && <button type="button" onClick={() => approveReminder.mutate({ schoolId, runId: run.id })} className="rounded-lg bg-[#0f5c4f] px-3 py-2 text-[10px] font-semibold text-white">Approve (no send)</button>}{(run.status === "proposed" || run.status === "approved") && <button type="button" onClick={() => cancelReminder.mutate({ schoolId, runId: run.id })} className="rounded-lg border border-[#dfc0bb] px-3 py-2 text-[10px] font-semibold text-[#a34d3d]">Cancel</button>}</div></div>)}</div> : <p className="mt-3 text-xs text-[#5b739a]">No reminder proposals exist for this school.</p>}
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]"><div className="overflow-hidden rounded-lg border border-[#deebe7] bg-white"><div className="border-b border-[#e7f4f0] px-5 py-4"><p className="text-sm font-semibold text-[#125941]">Collection cases</p><p className="mt-1 text-xs text-[#5b739a]">Balances are calculated from the existing invoice ledger.</p></div>{data.data?.cases?.length ? <div>{data.data.cases.map((item: any) => <div key={item.id} className="flex flex-col gap-3 border-b border-[#e7f4f0] px-5 py-4 last:border-0 sm:flex-row sm:items-center sm:justify-between"><div><div className="flex flex-wrap items-center gap-2"><p className="text-sm font-semibold text-[#133366]">{studentName(item.studentId)}</p><Tone tone={item.status === "disputed" ? "warn" : item.priority === "urgent" ? "danger" : item.priority === "high" ? "warn" : "neutral"}>{item.priority}</Tone><Tone tone={item.status === "settled" ? "good" : "neutral"}>{String(item.status).replaceAll("_", " ")}</Tone></div><p className="mono mt-1 text-[10px] text-[#5e77a0]">{item.invoices.map((invoice: any) => invoice.invoiceNo).join(", ") || "No invoice linked"}</p>{item.pausedReason && <p className="mt-1 text-xs text-[#a26b1e]">Follow-up paused: {item.pausedReason}</p>}</div><div className="text-left sm:text-right"><p className="text-sm font-bold text-[#0f5c4f]">{currency(item.outstanding)}</p><p className="mt-1 text-[10px] text-[#5e77a0]">Case #{item.id}</p></div></div>)}</div> : <div className="p-5 text-sm text-[#5b739a]">No Cash Assurance cases are open. Open one from an outstanding invoice when follow-up should be controlled and traceable.</div>}</div>

        <div className="overflow-hidden rounded-lg border border-[#deebe7] bg-white"><div className="border-b border-[#e7f4f0] px-5 py-4"><p className="text-sm font-semibold text-[#125941]">Payment evidence review</p><p className="mt-1 text-xs text-[#5b739a]">Accept only after linking a validated, recorded payment.</p></div>{reviewableEvidence.length ? <div>{reviewableEvidence.map((item: any) => { const validPayments = payments.filter(payment => payment.invoiceId === item.invoiceId); return <div key={item.id} className="border-b border-[#e7f4f0] px-5 py-4 last:border-0"><div className="flex justify-between gap-3"><div><p className="text-sm font-semibold text-[#133263]">Evidence #{item.id} · {currency(Number(item.amountClaimed))}</p><p className="mt-1 text-[10px] capitalize text-[#5e77a0]">{item.source.replaceAll("_", " ")} · Invoice #{item.invoiceId}</p></div><Tone tone="warn">Awaiting review</Tone></div><div className="mt-3 flex flex-wrap gap-2"><select id={`payment-${item.id}`} className="h-9 min-w-44 rounded-lg border border-[#dde7e4] bg-white px-2 text-xs" defaultValue=""><option value="">Link recorded payment</option>{validPayments.map(payment => <option value={payment.id} key={payment.id}>{payment.receiptNo} · {currency(Number(payment.amount))}</option>)}</select><button onClick={() => { const select = document.getElementById(`payment-${item.id}`) as HTMLSelectElement | null; reviewEvidence.mutate({ schoolId, evidenceId: item.id, status: "accepted", linkedPaymentId: Number(select?.value || 0) || undefined }); }} className="rounded-lg bg-[#0f5c4f] px-3 py-2 text-xs font-semibold text-white">Accept</button><button onClick={() => reviewEvidence.mutate({ schoolId, evidenceId: item.id, status: "rejected" })} className="rounded-lg border border-[#dfc0bb] px-3 py-2 text-xs font-semibold text-[#a34d3d]">Reject</button></div></div>; })}</div> : <div className="p-5 text-sm text-[#5b739a]">No payment evidence is waiting for review.</div>}</div></div>
    </>}
  </section>;
}

function Metric({ icon: Icon, label, value, detail, tone }: { icon: typeof CircleDollarSign; label: string; value: string; detail: string; tone: "pine" | "gold" | "sky" | "rose" | "sage" }) {
  const colour = { pine: "bg-[#e6f5f0] text-[#0f5c4f]", gold: "bg-[#fff3d7] text-[#9b701f]", sky: "bg-[#e8f3f7] text-[#26718a]", rose: "bg-[#fee9e7] text-[#b0493d]", sage: "bg-[#e6f5f0] text-[#4a5e7e]" }[tone];
  return <div className="rounded-lg border border-[#deebe7] bg-white p-4"><span className={`grid h-8 w-8 place-items-center rounded-md ${colour}`}><Icon className="h-4 w-4" /></span><p className="mt-4 text-xl font-semibold tracking-tight text-[#0f4c38]">{value}</p><p className="mt-1 text-xs font-semibold text-[#184081]">{label}</p><p className="mt-1 text-[10px] text-[#6079a1]">{detail}</p></div>;
}
