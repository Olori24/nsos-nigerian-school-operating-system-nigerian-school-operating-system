import { useMemo, useState } from "react";
import { AlertTriangle, BellRing, CalendarClock, Copy, HandCoins, Search, Users, Wallet } from "lucide-react";
import { toast } from "sonner";

const currency = (amount: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount || 0);

type Debtor = {
  studentId: number;
  name: string;
  admissionNo: string | null;
  className: string;
  guardianName: string | null;
  guardianPhone: string | null;
  billed: number;
  paid: number;
  outstanding: number;
  overdue: number;
  discount: number;
  invoiceCount: number;
  partPaidInvoices: number;
  paidPercent: number;
  oldestDueDate: string | null;
  overdueDays: number;
  dueToday: boolean;
  promise: { amount: number; promisedOn: string; dueNow: boolean } | null;
  caseId: number | null;
  caseStatus: string | null;
  casePriority: string | null;
  followUpPaused: boolean;
  largestInvoice: { id: number; invoiceNo: string; outstanding: number } | null;
  largestInvoiceHasCase: boolean;
};

export type FeeDebtorCentreData = {
  today: string;
  summary: {
    billed: number;
    collected: number;
    outstanding: number;
    overdue: number;
    discounts: number;
    collectionRate: number;
    debtorCount: number;
    outstandingInvoices: number;
    partPaidDebtors: number;
    untouchedDebtors: number;
    withoutCase: number;
    promiseDueCount: number;
    dueTodayCount: number;
    defaultersTodayCount: number;
    defaultersTodayAmount: number;
  };
  ageing: { current: number; days1to30: number; days31to60: number; over60: number };
  byClass: { className: string; debtors: number; outstanding: number; overdue: number; billed: number; paid: number }[];
  debtors: Debtor[];
  debtorsTruncated: boolean;
};

const filters = [
  { key: "all", label: "All debtors" },
  { key: "overdue", label: "Overdue" },
  { key: "part", label: "Part paid" },
  { key: "untouched", label: "Nothing paid" },
  { key: "today", label: "Due or promise today" },
  { key: "nocase", label: "No follow-up case" },
] as const;
type FilterKey = (typeof filters)[number]["key"];

export function FeeDebtorCentre({ centre, onOpenCase, opening, onQueueReminders, queueing }: {
  centre: FeeDebtorCentreData;
  onOpenCase: (debtor: Debtor) => void;
  opening: boolean;
  onQueueReminders: () => void;
  queueing: boolean;
}) {
  const [filter, setFilter] = useState<FilterKey>("all");
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const summary = centre.summary;

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase();
    return centre.debtors.filter(debtor => {
      if (classFilter && debtor.className !== classFilter) return false;
      if (filter === "overdue" && debtor.overdue <= 0) return false;
      if (filter === "part" && debtor.paid <= 0) return false;
      if (filter === "untouched" && debtor.paid > 0) return false;
      if (filter === "today" && !debtor.dueToday && !debtor.promise?.dueNow) return false;
      if (filter === "nocase" && debtor.caseId) return false;
      if (term && !`${debtor.name} ${debtor.admissionNo ?? ""} ${debtor.className} ${debtor.guardianName ?? ""}`.toLowerCase().includes(term)) return false;
      return true;
    });
  }, [centre.debtors, filter, search, classFilter]);

  const copyReminder = async (debtor: Debtor) => {
    const text = `Good day ${debtor.guardianName ?? "parent or guardian"}, this is a gentle reminder from the school finance office. The outstanding fee balance for ${debtor.name} (${debtor.className}) is ${currency(debtor.outstanding)}. Please contact the school finance office to arrange payment or discuss a payment plan. Thank you.`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Reminder text copied. Paste it into WhatsApp or SMS yourself, nothing was sent.");
    } catch {
      toast.error("Copy failed on this device. The balance is shown on the debtor row.");
    }
  };

  return <section className="grid gap-5 rounded-2xl border border-[#dce8df] bg-white p-5 sm:p-6" aria-label="Fee debtor centre">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#123b31] text-white"><Wallet className="h-4 w-4" /></span>
          <div>
            <p className="text-base font-semibold text-[#1c4033]">Fee debtor centre</p>
            <p className="mt-0.5 text-xs text-[#587267]">Who owes, by class, with part payments and promise dates. Issued invoices only, balances from the existing ledger.</p>
          </div>
        </div>
      </div>
      <button type="button" disabled={queueing || summary.debtorCount === 0} onClick={onQueueReminders} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">
        <BellRing className="h-4 w-4" /> {queueing ? "Queueing reminders..." : "Queue today's reminders"}
      </button>
    </div>
    <p className="-mt-2 text-[11px] leading-5 text-[#758079]">One tap opens a follow-up case for overdue invoices that have none and creates reminder proposals for overdue balances and promises due. Every proposal still needs finance approval below. Nothing is sent to parents automatically, and disputed or paused cases are skipped.</p>

    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <CentreMetric icon={HandCoins} label="Collected" value={currency(summary.collected)} detail={`${summary.collectionRate}% of ${currency(summary.billed)} billed`} />
      <CentreMetric icon={Wallet} label="Outstanding" value={currency(summary.outstanding)} detail={`${summary.debtorCount} pupils, ${summary.outstandingInvoices} invoices`} />
      <CentreMetric icon={AlertTriangle} label="Overdue" value={currency(summary.overdue)} detail={`${summary.partPaidDebtors} part paid, ${summary.untouchedDebtors} nothing paid`} />
      <CentreMetric icon={CalendarClock} label="Defaulters today" value={String(summary.defaultersTodayCount)} detail={`${currency(summary.defaultersTodayAmount)} owed, ${summary.promiseDueCount} promises due, ${summary.dueTodayCount} due today`} />
    </div>

    <div className="grid gap-3 sm:grid-cols-4" aria-label="Arrears ageing">
      <Ageing label="Not yet due" value={centre.ageing.current} />
      <Ageing label="1 to 30 days overdue" value={centre.ageing.days1to30} />
      <Ageing label="31 to 60 days overdue" value={centre.ageing.days31to60} />
      <Ageing label="Over 60 days overdue" value={centre.ageing.over60} danger />
    </div>
    {summary.discounts > 0 && <p className="text-xs text-[#587267]">Discounts already applied on issued invoices, including sibling discounts where recorded: <strong>{currency(summary.discounts)}</strong>. {summary.withoutCase} debtors have no follow-up case yet.</p>}

    {centre.byClass.length > 0 && <div>
      <p className="text-sm font-semibold text-[#294239]">Outstanding by class</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => setClassFilter("")} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${!classFilter ? "bg-[#0f5c4f] text-white" : "bg-[#f1f4f0] text-[#52665b]"}`}>All classes</button>
        {centre.byClass.map(row => <button key={row.className} type="button" onClick={() => setClassFilter(classFilter === row.className ? "" : row.className)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${classFilter === row.className ? "bg-[#0f5c4f] text-white" : "bg-[#f1f4f0] text-[#52665b]"}`}>{row.className}: {currency(row.outstanding)} ({row.debtors})</button>)}
      </div>
    </div>}

    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap gap-1.5">
        {filters.map(item => <button key={item.key} type="button" onClick={() => setFilter(item.key)} className={`rounded-lg px-2.5 py-2 text-xs font-semibold ${filter === item.key ? "bg-[#123b31] text-white" : "bg-[#f1f4f0] text-[#64736c]"}`}>{item.label}</button>)}
      </div>
      <label className="relative block lg:w-72">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a8780]" />
        <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search pupil, class or guardian" className="h-10 w-full rounded-lg border border-[#dfe5df] bg-white pl-9 pr-3 text-sm text-[#294239] outline-none focus:border-[#0f5c4f]" />
      </label>
    </div>

    {summary.debtorCount === 0 ? <div className="rounded-xl bg-[#f5fbf5] p-5 text-sm text-[#40594d]">No pupil owes anything on issued invoices. When fees are issued and part paid, debtors will appear here worst first.</div>
      : visible.length === 0 ? <div className="rounded-xl bg-[#fafcf9] p-5 text-sm text-[#758079]">No debtor matches this filter and search.</div>
      : <div className="overflow-hidden rounded-xl border border-[#e7ede7]">
          <p className="border-b border-[#edf0eb] bg-[#fafcf9] px-4 py-2.5 text-[11px] font-semibold text-[#68776f]">Showing {Math.min(visible.length, 50)} of {visible.length} matching debtors{centre.debtorsTruncated ? ", worst first, list capped for speed" : ""}</p>
          {visible.slice(0, 50).map(debtor => <div key={debtor.studentId} className="grid gap-3 border-b border-[#edf0eb] px-4 py-4 last:border-0 lg:grid-cols-[1.2fr_.8fr_auto] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-[#31483d]">{debtor.name}</p>
                <span className="rounded-full bg-[#eef2ef] px-2 py-0.5 text-[10px] font-semibold text-[#52665b]">{debtor.className}</span>
                {debtor.overdue > 0 && <span className="rounded-full bg-[#fee9e7] px-2 py-0.5 text-[10px] font-semibold text-[#a44738]">{debtor.overdueDays} days overdue</span>}
                {debtor.dueToday && <span className="rounded-full bg-[#fff4dc] px-2 py-0.5 text-[10px] font-semibold text-[#956821]">Due today</span>}
                {debtor.promise?.dueNow && <span className="rounded-full bg-[#fff4dc] px-2 py-0.5 text-[10px] font-semibold text-[#956821]">Promise due</span>}
                {debtor.followUpPaused && <span className="rounded-full bg-[#fff4dc] px-2 py-0.5 text-[10px] font-semibold text-[#956821]">Follow-up paused</span>}
              </div>
              <p className="mt-1 text-[11px] text-[#7a847e]">
                {debtor.admissionNo ? `${debtor.admissionNo} · ` : ""}{debtor.invoiceCount} invoice{debtor.invoiceCount === 1 ? "" : "s"}
                {debtor.guardianName ? ` · Guardian: ${debtor.guardianName}` : " · No guardian recorded"}
                {debtor.guardianPhone ? <> · <a className="font-semibold text-[#0f5c4f] underline underline-offset-2" href={`tel:${debtor.guardianPhone}`}>{debtor.guardianPhone}</a></> : ""}
              </p>
              {debtor.promise && <p className="mt-1 text-[11px] text-[#68776f]">Promised {currency(debtor.promise.amount)} by {debtor.promise.promisedOn}</p>}
              {debtor.caseId ? <p className="mt-1 text-[11px] text-[#68776f]">Case #{debtor.caseId} · {String(debtor.caseStatus).replaceAll("_", " ")} · {debtor.casePriority} priority</p> : <p className="mt-1 text-[11px] text-[#a26b1e]">No follow-up case yet</p>}
            </div>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-bold text-[#123b31]">{currency(debtor.outstanding)} owed</span>
                <span className="text-[11px] text-[#7a847e]">{currency(debtor.paid)} of {currency(debtor.billed)} paid</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#edf0eb]" role="progressbar" aria-valuenow={Math.round(debtor.paidPercent)} aria-valuemin={0} aria-valuemax={100} aria-label={`${debtor.name} paid ${debtor.paidPercent} percent`}>
                <div className="h-full rounded-full bg-[#0f5c4f]" style={{ width: `${Math.min(100, Math.max(0, debtor.paidPercent))}%` }} />
              </div>
              <p className="mt-1.5 text-[11px] text-[#7a847e]">{debtor.paidPercent}% paid{debtor.partPaidInvoices > 0 ? ` · ${debtor.partPaidInvoices} part paid invoice${debtor.partPaidInvoices === 1 ? "" : "s"}` : " · nothing paid yet"}{debtor.discount > 0 ? ` · ${currency(debtor.discount)} discount applied` : ""}</p>
            </div>
            <div className="flex flex-wrap gap-2 lg:justify-end">
              <button type="button" onClick={() => copyReminder(debtor)} className="inline-flex items-center gap-1.5 rounded-lg border border-[#cfe0d4] px-3 py-2 text-xs font-semibold text-[#0f5c4f]"><Copy className="h-3.5 w-3.5" /> Copy reminder</button>
              {!debtor.largestInvoiceHasCase && debtor.largestInvoice && <button type="button" disabled={opening} onClick={() => onOpenCase(debtor)} className="rounded-lg bg-[#123b31] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Open case</button>}
            </div>
          </div>)}
        </div>}
    <p className="flex items-center gap-2 text-[11px] text-[#758079]"><Users className="h-3.5 w-3.5" /> Balances update from recorded payments only. Recording a part payment stays in the Payment form above, and this centre never posts money by itself.</p>
  </section>;
}

function CentreMetric({ icon: Icon, label, value, detail }: { icon: typeof Wallet; label: string; value: string; detail: string }) {
  return <div className="rounded-2xl border border-[#e1e8e1] bg-[#fbfdfb] p-4">
    <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#e8f3eb] text-[#0f5c4f]"><Icon className="h-4 w-4" /></span>
    <p className="mt-4 text-xl font-semibold tracking-[-0.03em] text-[#203b30]">{value}</p>
    <p className="mt-1 text-xs font-semibold text-[#40594d]">{label}</p>
    <p className="mt-1 text-[10px] leading-4 text-[#7a8780]">{detail}</p>
  </div>;
}

function Ageing({ label, value, danger = false }: { label: string; value: number; danger?: boolean }) {
  return <div className={`rounded-xl border p-3 ${danger && value > 0 ? "border-[#f0c9c3] bg-[#fff5f3]" : "border-[#e7ede7] bg-[#fafcf9]"}`}>
    <p className="text-sm font-bold text-[#294239]">{currency(value)}</p>
    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7a8780]">{label}</p>
  </div>;
}
