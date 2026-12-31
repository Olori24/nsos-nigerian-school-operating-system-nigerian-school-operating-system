import { useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { friendlyErrorMessage } from "@/lib/friendlyError";
import {
  approvalStatusLabel,
  type AgentExecutorApprovalAction,
  type AgentExecutorStatus,
} from "@shared/agentExecutorCore";
import {
  Banknote,
  BellRing,
  Bot,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileClock,
  History,
  Loader2,
  Pencil,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  WalletCards,
  X,
} from "@/components/icons";

const money = (value: number) =>
  `NGN ${Math.round(value).toLocaleString("en-NG")}`;

const fieldClass =
  "h-11 w-full rounded-lg border border-[#d3eae2] bg-white px-3 text-sm text-[#091830] outline-none transition focus:border-[#0f5c4f] focus:ring-2 focus:ring-[#0f5c4f]/10 dark:border-white/15 dark:bg-white/5 dark:text-white";

const statusStyle: Record<AgentExecutorStatus, string> = {
  pending: "bg-[#fff3dd] text-[#855d15]",
  approved_not_executed: "bg-[#e7f2fb] text-[#21638b]",
  rejected: "bg-[#eff5f3] text-[#4c6182]",
  expired: "bg-[#eff5f3] text-[#4c6182]",
  blocked: "bg-[#fff0ee] text-[#a2443a]",
};

const actionOptions: {
  id: AgentExecutorApprovalAction;
  label: string;
  note: string;
  icon: typeof Send;
}[] = [
  {
    id: "send_message",
    label: "Send a message",
    note: "Queued for your decision. Nothing sends in this slice.",
    icon: Send,
  },
  {
    id: "record_payment",
    label: "Record a payment",
    note: "Queued only. No money moves and no ledger changes.",
    icon: Banknote,
  },
  {
    id: "delete_record",
    label: "Delete a record",
    note: "Queued only. Nothing is deleted in this slice.",
    icon: Trash2,
  },
  {
    id: "export_data",
    label: "Export data",
    note: "Queued only. No file is produced in this slice.",
    icon: Download,
  },
  {
    id: "update_record",
    label: "Update a record",
    note: "Queued only. No record changes in this slice.",
    icon: Pencil,
  },
];

function auditLabel(eventType: string) {
  return eventType
    .replace(/^agent_executor_/, "")
    .replaceAll("_", " ")
    .replace(/^./, letter => letter.toUpperCase());
}

export function AgentExecutor({ schoolId }: { schoolId: number }) {
  const utils = trpc.useUtils();
  const overview = trpc.agentExecutor.overview.useQuery({ schoolId });
  const [tone, setTone] = useState<"gentle" | "firm">("gentle");
  const [draft, setDraft] = useState<{
    draftText: string;
    basedOn: string;
  } | null>(null);
  const [actionType, setActionType] =
    useState<AgentExecutorApprovalAction>("send_message");
  const [channel, setChannel] = useState("whatsapp");
  const [audience, setAudience] = useState("fee_defaulters");
  const [draftText, setDraftText] = useState("");
  const [amountNgn, setAmountNgn] = useState("");
  const [method, setMethod] = useState("bank_transfer");
  const [recordType, setRecordType] = useState("student");
  const [recordId, setRecordId] = useState("");
  const [exportType, setExportType] = useState("fees");
  const [format, setFormat] = useState("csv");
  const [field, setField] = useState("");
  const [newValue, setNewValue] = useState("");

  const refresh = () => utils.agentExecutor.overview.invalidate({ schoolId });

  const draftMutation = trpc.agentExecutor.draftReminder.useMutation({
    onSuccess: result => {
      setDraft(result);
      toast.success("Reminder draft ready. Nothing was sent.");
      void refresh();
    },
    onError: error => toast.error(friendlyErrorMessage(error)),
  });

  const requestMutation = trpc.agentExecutor.requestApproval.useMutation({
    onSuccess: result => {
      toast.success(
        result.created
          ? "Request queued for your decision. Nothing was executed."
          : "That exact request is already in your queue."
      );
      void refresh();
    },
    onError: error => toast.error(friendlyErrorMessage(error)),
  });

  const decideMutation = trpc.agentExecutor.decide.useMutation({
    onSuccess: result => {
      toast.success(
        result.item.status === "approved_not_executed"
          ? "Approved and recorded. Nothing was sent, charged, deleted, exported or updated."
          : "Decision recorded. Nothing was executed."
      );
      void refresh();
    },
    onError: error => {
      toast.error(friendlyErrorMessage(error));
      void refresh();
    },
  });

  const params = useMemo((): Record<string, string | number> => {
    switch (actionType) {
      case "send_message":
        return { channel, audience, draftText: draftText.trim() };
      case "record_payment":
        return { amountNgn: Number(amountNgn), method };
      case "delete_record":
        return { recordType, recordId: Number(recordId) };
      case "export_data":
        return { exportType, format };
      case "update_record":
        return {
          recordType,
          recordId: Number(recordId),
          field: field.trim(),
          newValue: newValue.trim(),
        };
    }
  }, [
    actionType,
    amountNgn,
    audience,
    channel,
    draftText,
    exportType,
    field,
    format,
    method,
    newValue,
    recordId,
    recordType,
  ]);

  const data = overview.data;
  const pendingCount =
    data?.approvals.filter(item => item.status === "pending").length ?? 0;

  return (
    <div className="grid gap-5">
      <section className="premium-hero relative overflow-hidden rounded-lg p-5 text-white sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-[#d8b45a]/20 blur-2xl"
        />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-[#f0cd78]">
              <Bot className="h-4 w-4" /> NSOS Agent executor
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              The agent reads and drafts. You decide the rest.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[#c9d5ec]">
              Owner only. School totals and reminder drafts run here. Send,
              money, delete, export and record update requests wait in your
              approval queue, and approving records your decision only.
            </p>
          </div>
          <div className="rounded-lg border border-white/15 bg-black/15 px-4 py-3 text-center">
            <p className="text-2xl font-bold">{pendingCount}</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#c9d5ec]">
              Waiting for you
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void overview.refetch()}
          className="relative mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/25 px-4 text-xs font-bold text-white transition hover:bg-white/10"
        >
          <RefreshCw
            className={`h-4 w-4 ${overview.isFetching ? "animate-spin motion-reduce:animate-none" : ""}`}
          />
          Refresh school totals
        </button>
      </section>

      {overview.isLoading ? (
        <section
          role="status"
          aria-busy="true"
          className="rounded-lg border border-[#d8ece5] bg-white p-6 text-sm text-[#445775] dark:border-white/10 dark:bg-white/5 dark:text-[#c9d5ec]"
        >
          <Loader2 className="mb-3 h-5 w-5 animate-spin motion-reduce:animate-none" />
          Reading your school totals. No names are loaded here.
        </section>
      ) : overview.isError || !data ? (
        <section className="rounded-lg border border-[#f0d9d6] bg-[#fff7f6] p-6 dark:border-white/10 dark:bg-white/5">
          <p className="flex items-center gap-2 text-sm font-bold text-[#8a3a34] dark:text-white">
            <ShieldCheck className="h-5 w-5" /> Owner access needed
          </p>
          <p className="mt-2 text-sm leading-6 text-[#6b4a47] dark:text-[#c9d5ec]">
            {overview.error
              ? friendlyErrorMessage(overview.error)
              : "The agent executor could not be opened for this school."}
          </p>
        </section>
      ) : (
        <>
          <section
            aria-label="School totals"
            className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            <article className="rounded-lg border border-[#d8ece5] bg-white p-5 dark:border-white/10 dark:bg-white/5">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#5e77a0]">
                <WalletCards className="h-4 w-4 text-[#0f5c4f]" /> Fees
                outstanding
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[#0b2350] dark:text-white">
                {money(data.fees.totalOutstandingNgn)}
              </p>
              <p className="mt-1 text-xs leading-5 text-[#597198] dark:text-[#c9d5ec]">
                {data.fees.issuedCount + data.fees.partialCount + data.fees.overdueCount}{" "}
                open invoices. {data.fees.collectionRatePercent}% collected of{" "}
                {money(data.fees.totalInvoicedNgn)} invoiced.
              </p>
            </article>
            <article className="rounded-lg border border-[#d8ece5] bg-white p-5 dark:border-white/10 dark:bg-white/5">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#5e77a0]">
                <CheckCircle2 className="h-4 w-4 text-[#0f5c4f]" /> Fees
                collected
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[#0b2350] dark:text-white">
                {money(data.fees.totalCollectedNgn)}
              </p>
              <p className="mt-1 text-xs leading-5 text-[#597198] dark:text-[#c9d5ec]">
                {data.fees.paidCount} paid, {data.fees.partialCount} part paid,{" "}
                {data.fees.overdueCount} overdue, {data.fees.draftCount} draft.
              </p>
            </article>
            <article className="rounded-lg border border-[#d8ece5] bg-white p-5 dark:border-white/10 dark:bg-white/5">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#5e77a0]">
                <ClipboardCheck className="h-4 w-4 text-[#0f5c4f]" />{" "}
                Attendance rate
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[#0b2350] dark:text-white">
                {data.attendance.attendanceRatePercent}%
              </p>
              <p className="mt-1 text-xs leading-5 text-[#597198] dark:text-[#c9d5ec]">
                {data.attendance.presentCount} present,{" "}
                {data.attendance.lateCount} late,{" "}
                {data.attendance.absentCount} absent,{" "}
                {data.attendance.excusedCount} excused.
              </p>
            </article>
            <article className="rounded-lg border border-[#d8ece5] bg-white p-5 dark:border-white/10 dark:bg-white/5">
              <p className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#5e77a0]">
                <FileClock className="h-4 w-4 text-[#0f5c4f]" /> Last 7 days
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[#0b2350] dark:text-white">
                {data.attendance.recentAttendanceRatePercent}%
              </p>
              <p className="mt-1 text-xs leading-5 text-[#597198] dark:text-[#c9d5ec]">
                {data.attendance.recentRecordCount} recent records.
                {data.attendance.latestAttendanceDate
                  ? ` Latest register date ${data.attendance.latestAttendanceDate}.`
                  : " No attendance recorded yet."}
              </p>
            </article>
          </section>

          <div className="grid gap-5 xl:grid-cols-2">
            <section className="rounded-lg border border-[#d8ece5] bg-white p-5 dark:border-white/10 dark:bg-white/5">
              <p className="flex items-center gap-2 text-sm font-bold text-[#135d44] dark:text-white">
                <BellRing className="h-5 w-5" /> Fee reminder draft
              </p>
              <p className="mt-1 text-xs leading-5 text-[#597198] dark:text-[#c9d5ec]">
                Built from school totals only. Review the words, then decide
                yourself how to use them. This panel sends nothing.
              </p>
              <div
                className="mt-4 grid grid-cols-2 gap-2"
                role="group"
                aria-label="Reminder tone"
              >
                {(["gentle", "firm"] as const).map(option => (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={tone === option}
                    onClick={() => setTone(option)}
                    className={`min-h-11 rounded-lg border px-3 text-xs font-bold capitalize transition ${
                      tone === option
                        ? "border-[#0f5c4f] bg-[#eaf6f2] text-[#0f5c4f]"
                        : "border-[#d8ece5] text-[#445775] hover:bg-[#f7fcfa] dark:border-white/15 dark:text-white"
                    }`}
                  >
                    {option} tone
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={draftMutation.isPending}
                onClick={() => draftMutation.mutate({ schoolId, tone })}
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0e604f] px-4 text-xs font-bold text-white transition hover:bg-[#094b3e] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {draftMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                Draft reminder from school totals
              </button>
              {draft ? (
                <div className="mt-4 rounded-lg border border-[#e5d3a1] bg-[#fffaf0] p-4 dark:border-[#7a5410] dark:bg-[#2b2110]">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8a5a12] dark:text-[#fde68a]">
                    Draft only, not sent
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[#3d2f0d] dark:text-[#fde68a]">
                    {draft.draftText}
                  </p>
                  <p className="mt-3 text-[11px] leading-4 text-[#8a6d2f] dark:text-[#f0cd78]">
                    {draft.basedOn}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActionType("send_message");
                      setDraftText(draft.draftText);
                      document
                        .getElementById("agent-executor-request")
                        ?.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#d8b45a] px-4 text-xs font-bold text-[#6b4e0e] dark:text-[#fde68a]"
                  >
                    <Send className="h-4 w-4" /> Queue this draft for my
                    decision
                  </button>
                </div>
              ) : null}
            </section>

            <section
              id="agent-executor-request"
              className="rounded-lg border border-[#d8ece5] bg-white p-5 dark:border-white/10 dark:bg-white/5"
            >
              <p className="flex items-center gap-2 text-sm font-bold text-[#135d44] dark:text-white">
                <ShieldCheck className="h-5 w-5" /> Request an approval
              </p>
              <p className="mt-1 text-xs leading-5 text-[#597198] dark:text-[#c9d5ec]">
                These actions never run from the agent. They wait here with a
                fingerprint of the exact effect, an expiry, and your decision.
              </p>
              <div className="mt-4 grid gap-2">
                {actionOptions.map(option => {
                  const Icon = option.icon;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={actionType === option.id}
                      onClick={() => setActionType(option.id)}
                      className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2 text-left transition ${
                        actionType === option.id
                          ? "border-[#0f5c4f] bg-[#eaf6f2]"
                          : "border-[#d8ece5] hover:bg-[#f7fcfa] dark:border-white/15"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0 text-[#0f5c4f] dark:text-[#7dd3b8]" />
                      <span>
                        <span className="block text-xs font-bold text-[#133264] dark:text-white">
                          {option.label}
                        </span>
                        <span className="block text-[11px] leading-4 text-[#597198] dark:text-[#c9d5ec]">
                          {option.note}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 grid gap-3">
                {actionType === "send_message" ? (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                        Channel
                        <select
                          className={fieldClass}
                          value={channel}
                          onChange={event => setChannel(event.target.value)}
                        >
                          <option value="whatsapp">WhatsApp</option>
                          <option value="sms">SMS</option>
                          <option value="email">Email</option>
                        </select>
                      </label>
                      <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                        Audience
                        <select
                          className={fieldClass}
                          value={audience}
                          onChange={event => setAudience(event.target.value)}
                        >
                          <option value="fee_defaulters">
                            Families with open fees
                          </option>
                          <option value="all_parents">All parents</option>
                          <option value="staff">Staff</option>
                        </select>
                      </label>
                    </div>
                    <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                      Message draft
                      <textarea
                        className="min-h-28 w-full rounded-lg border border-[#d3eae2] bg-white px-3 py-3 text-sm text-[#091830] outline-none focus:border-[#0f5c4f] focus:ring-2 focus:ring-[#0f5c4f]/10 dark:border-white/15 dark:bg-white/5 dark:text-white"
                        maxLength={600}
                        value={draftText}
                        onChange={event => setDraftText(event.target.value)}
                        placeholder="Write the exact words you want reviewed. Do not paste phone numbers or pupil details."
                      />
                    </label>
                  </>
                ) : null}
                {actionType === "record_payment" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                      Amount in NGN
                      <input
                        className={fieldClass}
                        inputMode="decimal"
                        value={amountNgn}
                        onChange={event => setAmountNgn(event.target.value)}
                        placeholder="50000"
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                      Method
                      <select
                        className={fieldClass}
                        value={method}
                        onChange={event => setMethod(event.target.value)}
                      >
                        <option value="bank_transfer">Bank transfer</option>
                        <option value="cash">Cash</option>
                        <option value="card">Card</option>
                        <option value="pos">POS</option>
                        <option value="cheque">Cheque</option>
                        <option value="other">Other</option>
                      </select>
                    </label>
                  </div>
                ) : null}
                {actionType === "delete_record" ||
                actionType === "update_record" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                      Record type
                      <select
                        className={fieldClass}
                        value={recordType}
                        onChange={event => setRecordType(event.target.value)}
                      >
                        <option value="student">Student</option>
                        <option value="staff">Staff</option>
                        <option value="invoice">Invoice</option>
                        <option value="announcement">Announcement</option>
                        <option value="class">Class</option>
                      </select>
                    </label>
                    <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                      Record number
                      <input
                        className={fieldClass}
                        inputMode="numeric"
                        value={recordId}
                        onChange={event => setRecordId(event.target.value)}
                        placeholder="Record ID"
                      />
                    </label>
                  </div>
                ) : null}
                {actionType === "update_record" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                      Field
                      <input
                        className={fieldClass}
                        value={field}
                        onChange={event => setField(event.target.value)}
                        placeholder="status"
                      />
                    </label>
                    <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                      New value
                      <input
                        className={fieldClass}
                        value={newValue}
                        onChange={event => setNewValue(event.target.value)}
                        placeholder="New value"
                      />
                    </label>
                  </div>
                ) : null}
                {actionType === "export_data" ? (
                  <div className="grid grid-cols-2 gap-3">
                    <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                      Export
                      <select
                        className={fieldClass}
                        value={exportType}
                        onChange={event => setExportType(event.target.value)}
                      >
                        <option value="fees">Fees</option>
                        <option value="attendance">Attendance</option>
                        <option value="students">Students</option>
                        <option value="results">Results</option>
                      </select>
                    </label>
                    <label className="grid gap-1 text-xs font-bold text-[#445775] dark:text-white">
                      Format
                      <select
                        className={fieldClass}
                        value={format}
                        onChange={event => setFormat(event.target.value)}
                      >
                        <option value="csv">CSV</option>
                        <option value="pdf">PDF</option>
                      </select>
                    </label>
                  </div>
                ) : null}
              </div>

              <button
                type="button"
                disabled={requestMutation.isPending}
                onClick={() =>
                  requestMutation.mutate({
                    schoolId,
                    actionType,
                    params,
                    idempotencyKey: crypto.randomUUID(),
                  })
                }
                className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#0b2350] px-4 text-xs font-bold text-white transition hover:bg-[#12315f] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {requestMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                Queue for my decision, execute nothing
              </button>
            </section>
          </div>

          <section className="rounded-lg border border-[#d8ece5] bg-white p-5 dark:border-white/10 dark:bg-white/5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm font-bold text-[#135d44] dark:text-white">
                <FileClock className="h-5 w-5" /> Approval queue
              </p>
              <span className="rounded-full bg-[#f0f9f6] px-2.5 py-1 text-[10px] font-bold text-[#1d8d68]">
                {data.approvals.length} recent items
              </span>
            </div>
            {data.approvals.length === 0 ? (
              <p className="mt-4 rounded-lg border border-dashed border-[#d1e9e1] bg-[#fbfdfc] p-4 text-xs leading-5 text-[#5c749c] dark:border-white/15 dark:bg-white/5 dark:text-[#c9d5ec]">
                Nothing is waiting. Queue a send, money, delete, export or
                record update request above and it will appear here for your
                decision. Nothing runs on its own.
              </p>
            ) : (
              <div className="mt-4 grid gap-3">
                {data.approvals.map(item => (
                  <article
                    key={item.id}
                    className="rounded-lg border border-[#dcede7] bg-[#fbfdfc] p-4 dark:border-white/10 dark:bg-white/5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[#133264] dark:text-white">
                        {item.summary}
                      </p>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${statusStyle[item.status]}`}
                      >
                        {approvalStatusLabel(item.status)}
                      </span>
                    </div>
                    <p className="mt-2 text-[11px] leading-5 text-[#597198] dark:text-[#c9d5ec]">
                      Fingerprint {item.effectHash.slice(0, 12)}. Expires{" "}
                      {new Date(item.expiresAt).toLocaleString("en-NG")}.
                      Executed: no.
                    </p>
                    {typeof item.effect.params.draftText === "string" ? (
                      <p className="mt-2 rounded-lg bg-white p-3 text-xs leading-5 text-[#445775] dark:bg-black/20 dark:text-[#e8eefb]">
                        {item.effect.params.draftText}
                      </p>
                    ) : null}
                    {item.status === "pending" ? (
                      <div className="mt-3 grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={decideMutation.isPending}
                          onClick={() =>
                            decideMutation.mutate({
                              schoolId,
                              approvalId: item.id,
                              decision: "approve",
                              expectedEffectHash: item.effectHash,
                            })
                          }
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#0e604f] px-3 text-xs font-bold text-white transition hover:bg-[#094b3e] disabled:opacity-60"
                        >
                          <CheckCircle2 className="h-4 w-4" /> Approve only
                        </button>
                        <button
                          type="button"
                          disabled={decideMutation.isPending}
                          onClick={() =>
                            decideMutation.mutate({
                              schoolId,
                              approvalId: item.id,
                              decision: "reject",
                              expectedEffectHash: item.effectHash,
                            })
                          }
                          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#e3c8c4] bg-white px-3 text-xs font-bold text-[#8a3a34] transition hover:bg-[#fff7f6] disabled:opacity-60 dark:bg-transparent dark:text-[#f3c6c0]"
                        >
                          <X className="h-4 w-4" /> Reject
                        </button>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            )}
          </section>

          <div className="grid gap-5 xl:grid-cols-2">
            <section className="rounded-lg border border-[#d8ece5] bg-white p-5 dark:border-white/10 dark:bg-white/5">
              <p className="flex items-center gap-2 text-sm font-bold text-[#135d44] dark:text-white">
                <History className="h-5 w-5" /> Audit trail
              </p>
              <p className="mt-1 text-xs leading-5 text-[#597198] dark:text-[#c9d5ec]">
                Actions, fingerprints and counts only. Message text and
                personal details are never written to the audit trail.
              </p>
              {data.auditTrail.length === 0 ? (
                <p className="mt-4 text-xs leading-5 text-[#597198] dark:text-[#c9d5ec]">
                  No executor activity recorded yet for this school.
                </p>
              ) : (
                <ol className="mt-4 grid gap-2">
                  {data.auditTrail.slice(0, 12).map(event => (
                    <li
                      key={event.id}
                      className="flex items-start justify-between gap-3 rounded-lg bg-[#f7fcfa] px-3 py-2.5 dark:bg-white/5"
                    >
                      <span className="text-xs font-semibold text-[#133264] dark:text-white">
                        {auditLabel(event.eventType)}
                      </span>
                      <span className="shrink-0 text-[11px] text-[#597198] dark:text-[#c9d5ec]">
                        {new Date(event.occurredAt).toLocaleString("en-NG")}
                      </span>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="rounded-lg border border-[#e5d3a1] bg-[#fffaf0] p-5 dark:border-[#7a5410] dark:bg-[#2b2110]">
              <p className="flex items-center gap-2 text-sm font-bold text-[#6b4e0e] dark:text-[#fde68a]">
                <ShieldCheck className="h-5 w-5" /> Honest limits of this slice
              </p>
              <ul className="mt-3 grid gap-2 text-xs leading-5 text-[#6b5518] dark:text-[#f0cd78]">
                {data.limits.map(limit => (
                  <li key={limit} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{limit}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] leading-4 text-[#8a6d2f] dark:text-[#f0cd78]">
                {data.storageNote}
              </p>
            </section>
          </div>
        </>
      )}
    </div>
  );
}
