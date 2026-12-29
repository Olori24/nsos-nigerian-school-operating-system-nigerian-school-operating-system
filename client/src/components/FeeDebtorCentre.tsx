import React, { useMemo, useState } from "react";
import { AlertTriangle, BellRing, CalendarClock, Copy, HandCoins, Search, Users, Wallet } from "@/components/icons";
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

  return <section className="premium-card grid gap-5 overflow-hidden rounded-[1.6rem] p-4 sm:p-6" aria-label="Fee debtor centre">
    <div className="premium-hero rounded-[1.4rem] p-5 sm:p-6">
      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-[#f0cd78]">Fee Recovery</p>
          <p className="mt-3 text-[11px] font-bold uppercase tracking-[.14em] text-[#c9d5ec]">Total collected</p>
          <p className="mt-1 break-words text-3xl font-black tracking-tight sm:text-4xl">{currency(summary.collected)}</p>
          <p className="mt-3 inline-flex rounded-full bg-[#0b6b4f] px-3 py-1.5 text-[11px] font-extrabold text-white">{summary.collectionRate}% of {currency(summary.billed)} billed</p>
        </div>
        <div className="premium-donut h-24 w-24 shrink-0 sm:h-32 sm:w-32" style={{ "--premium-progress": `${Math.max(0, Math.min(100, summary.collectionRate))}%` } as React.CSSProperties} role="img" aria-label={`${summary.collectionRate} percent collected`}><span className="text-xl font-black sm:text-2xl">{summary.collectionRate}%</span></div>
      </div>
      <div className="relative z-10 mt-5 h-2 overflow-hidden rounded-full bg-white/15"><span className="block h-full rounded-full bg-gradient-to-r from-[#d8b45a] to-[#6ee7b7]" style={{ width: `${Math.max(0, Math.min(100, summary.collectionRate))}%` }} /></div>
    </div>
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#0b2350] text-[#f0cd78]"><Wallet className="h-4 w-4" /></span>
          <div>
            <p className="display-face text-2xl font-semibold text-[#0b2350] dark:text-white">Fee debtor centre</p>
            <p className="mt-0.5 text-xs text-[#4d6076] dark:text-[#c9d5ec]">Who owes, by class, with part payments and promise dates. Issued invoices only, balances from the existing ledger.</p>
          </div>
        </div>
      </div>
      <button type="button" disabled={queueing || summary.debtorCount === 0} onClick={onQueueReminders} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0b6b4f] px-4 py-3 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(11,107,79,.22)] disabled:opacity-50">
        <BellRing className="h-4 w-4" /> {queueing ? "Queueing reminders..." : "Queue today's reminders"}
      </button>
    </div>
    <p className="-mt-2 text-[11px] leading-5 text-[#4d6076] dark:text-[#c9d5ec]">One tap opens a follow-up case for overdue invoices that have none and creates reminder proposals for overdue balances and promises due. Every proposal still needs finance approval below. Nothing is sent to parents automatically, and disputed or paused cases are skipped.</p>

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
    {summary.discounts > 0 && <p className="text-xs text-[#4d6076] dark:text-[#c9d5ec]">Discounts already applied on issued invoices, including sibling discounts where recorded: <strong>{currency(summary.discounts)}</strong>. {summary.withoutCase} debtors have no follow-up case yet.</p>}

    {centre.byClass.length > 0 && <div>
      <div className="flex items-end justify-between gap-3"><p className="display-face text-xl font-semibold text-[#0b2350] dark:text-white">Collection by class</p><p className="text-[11px] font-bold text-[#4d6076] dark:text-[#c9d5ec]">Tap a class to filter</p></div>
      <div className="mt-3 grid gap-2.5">
        <button type="button" onClick={() => setClassFilter("")} aria-pressed={!classFilter} className={`min-h-11 rounded-full px-3.5 py-2 text-left text-xs font-bold ${!classFilter ? "bg-[#0b2350] text-white dark:bg-[#f0cd78] dark:text-[#0b2350]" : "bg-white text-[#4d6076] ring-1 ring-[#e5e0d2] dark:bg-[#12294f] dark:text-[#c9d5ec] dark:ring-[#2c4774]"}`}>All classes</button>
        {centre.byClass.map((row, index) => {
          const rate = row.billed ? Math.round((row.paid / row.billed) * 100) : 0;
          const active = classFilter === row.className;
          return <button key={row.className} type="button" onClick={() => setClassFilter(active ? "" : row.className)} aria-pressed={active} className={`grid grid-cols-[2.75rem_1fr_auto] items-center gap-3 rounded-2xl border p-3 text-left transition active:scale-[.99] ${active ? "border-[#d8b45a] bg-[#fffaf0] dark:bg-[#2b2110]" : "border-[#e5e0d2] bg-white dark:border-[#2c4774] dark:bg-[#0d2247]"}`}>
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#0b2350] text-sm font-black text-[#f0cd78]">{row.className.replace(/[^0-9]/g, "").slice(0, 2) || row.className.slice(0, 1)}</span>
            <span className="min-w-0"><span className="flex flex-wrap justify-between gap-2 text-xs font-extrabold text-[#0b2350] dark:text-white"><span>{row.className}</span><span>{rate}%</span></span><span className={`premium-progress mt-2 block h-2 ${index % 3 === 1 ? "premium-progress-gold" : ""}`}><span style={{ width: `${Math.max(0, Math.min(100, rate))}%` }} /></span><span className="mt-1.5 block text-[11px] font-semibold text-[#4d6076] dark:text-[#c9d5ec]">{currency(row.paid)} collected · {currency(row.outstanding)} outstanding · {row.debtors} debtors</span></span>
            <span aria-hidden="true" className="text-lg font-black text-[#b8860b]">›</span>
          </button>;
        })}
      </div>
    </div>}

    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap gap-1.5">
        {filters.map(item => <button key={item.key} type="button" onClick={() => setFilter(item.key)} className={`min-h-11 rounded-full px-3.5 py-2 text-xs font-bold ${filter === item.key ? "bg-[#0b2350] text-white dark:bg-[#f0cd78] dark:text-[#0b2350]" : "bg-white text-[#4d6076] ring-1 ring-[#e5e0d2] dark:bg-[#12294f] dark:text-[#c9d5ec] dark:ring-[#2c4774]"}`}>{item.label}</button>)}
      </div>
      <label className="relative block lg:w-72">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4d6076] dark:text-[#c9d5ec]" />
        <input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search pupil, class or guardian" className="min-h-11 w-full rounded-xl border border-[#e5e0d2] bg-white pl-9 pr-3 text-sm text-[#0b2350] outline-none focus:border-[#b8860b] dark:border-[#46618f] dark:bg-[#0a1d3d] dark:text-white" />
      </label>
    </div>

    {summary.debtorCount === 0 ? <div className="rounded-2xl bg-[#dff3e8] p-5 text-sm font-semibold text-[#073d2c] dark:bg-[#0e3a2e] dark:text-[#d9fbe8]">No pupil owes anything on issued invoices. When fees are issued and part paid, debtors will appear here worst first.</div>
      : visible.length === 0 ? <div className="rounded-2xl bg-[#fbf8f1] p-5 text-sm text-[#4d6076] dark:bg-[#12294f] dark:text-[#c9d5ec]">No debtor matches this filter and search.</div>
      : <div className="overflow-hidden rounded-[1.25rem] border border-[#e5e0d2] dark:border-[#2c4774]">
          <p className="border-b border-[#e5e0d2] bg-[#fbf8f1] px-4 py-3 text-[11px] font-bold text-[#4d6076] dark:border-[#2c4774] dark:bg-[#12294f] dark:text-[#c9d5ec]">Showing {Math.min(visible.length, 50)} of {visible.length} matching debtors{centre.debtorsTruncated ? ", worst first, list capped for speed" : ""}</p>
          {visible.slice(0, 50).map(debtor => <div key={debtor.studentId} className="grid gap-3 border-b border-[#e5e0d2] px-4 py-4 dark:border-[#2c4774] last:border-0 lg:grid-cols-[1.2fr_.8fr_auto] lg:items-center">
            <div className="flex gap-3"><span className="premium-avatar h-11 w-11 text-xs" aria-hidden="true">{debtor.name.split(/\s+/).slice(0, 2).map(part => part[0]).join("").toUpperCase()}</span><div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-extrabold text-[#0b2350] dark:text-white">{debtor.name}</p>
                <span className="rounded-full bg-[#e9eef7] px-2 py-0.5 text-[10px] font-bold text-[#0b2350] dark:bg-[#16305c] dark:text-[#dbeafe]">{debtor.className}</span>
                {debtor.overdue > 0 && <span className="rounded-full bg-[#fee9e7] px-2 py-0.5 text-[10px] font-semibold text-[#a44738]">{debtor.overdueDays} days overdue</span>}
                {debtor.dueToday && <span className="rounded-full bg-[#fff4dc] px-2 py-0.5 text-[10px] font-semibold text-[#956821]">Due today</span>}
                {debtor.promise?.dueNow && <span className="rounded-full bg-[#fff4dc] px-2 py-0.5 text-[10px] font-semibold text-[#956821]">Promise due</span>}
                {debtor.followUpPaused && <span className="rounded-full bg-[#fff4dc] px-2 py-0.5 text-[10px] font-semibold text-[#956821]">Follow-up paused</span>}
              </div>
              <p className="mt-1 text-[11px] text-[#4d6076] dark:text-[#c9d5ec]">
                {debtor.admissionNo ? `${debtor.admissionNo} · ` : ""}{debtor.invoiceCount} invoice{debtor.invoiceCount === 1 ? "" : "s"}
                {debtor.guardianName ? ` · Guardian: ${debtor.guardianName}` : " · No guardian recorded"}
                {debtor.guardianPhone ? <> · <a className="font-semibold text-[#0f5c4f] underline underline-offset-2" href={`tel:${debtor.guardianPhone}`}>{debtor.guardianPhone}</a></> : ""}
              </p>
              {debtor.promise && <p className="mt-1 text-[11px] text-[#4d6076] dark:text-[#c9d5ec]">Promised {currency(debtor.promise.amount)} by {debtor.promise.promisedOn}</p>}
              {debtor.caseId ? <p className="mt-1 text-[11px] text-[#4d6076] dark:text-[#c9d5ec]">Case #{debtor.caseId} · {String(debtor.caseStatus).replaceAll("_", " ")} · {debtor.casePriority} priority</p> : <p className="mt-1 text-[11px] font-bold text-[#7a5410] dark:text-[#f0cd78]">No follow-up case yet</p>}
            </div></div>
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-base font-black text-[#0b2350] dark:text-[#f0cd78]">{currency(debtor.outstanding)} owed</span>
                <span className="text-[11px] text-[#4d6076] dark:text-[#c9d5ec]">{currency(debtor.paid)} of {currency(debtor.billed)} paid</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#e9e4d6] dark:bg-[#16305c]" role="progressbar" aria-valuenow={Math.round(debtor.paidPercent)} aria-valuemin={0} aria-valuemax={100} aria-label={`${debtor.name} paid ${debtor.paidPercent} percent`}>
                <div className="h-full rounded-full bg-gradient-to-r from-[#0b6b4f] to-[#159a6c]" style={{ width: `${Math.min(100, Math.max(0, debtor.paidPercent))}%` }} />
              </div>
              <p className="mt-1.5 text-[11px] text-[#4d6076] dark:text-[#c9d5ec]">{debtor.paidPercent}% paid{debtor.partPaidInvoices > 0 ? ` · ${debtor.partPaidInvoices} part paid invoice${debtor.partPaidInvoices === 1 ? "" : "s"}` : " · nothing paid yet"}{debtor.discount > 0 ? ` · ${currency(debtor.discount)} discount applied` : ""}</p>
            </div>
            <div className="flex flex-wrap gap-2 lg:justify-end">
              <button type="button" onClick={() => copyReminder(debtor)} className="inline-flex items-center gap-1.5 rounded-lg min-h-11 border border-[#d8b45a]/70 bg-white px-3 py-2 text-xs font-extrabold text-[#0b2350] dark:bg-transparent dark:text-white"><Copy className="h-3.5 w-3.5" /> Copy reminder</button>
              {!debtor.largestInvoiceHasCase && debtor.largestInvoice && <button type="button" disabled={opening} onClick={() => onOpenCase(debtor)} className="min-h-11 rounded-xl bg-[#0b2350] px-3 py-2 text-xs font-extrabold text-white dark:bg-[#f0cd78] dark:text-[#0b2350] disabled:opacity-50">Open case</button>}
            </div>
          </div>)}
        </div>}
    <p className="flex items-center gap-2 text-[11px] text-[#4d6076] dark:text-[#c9d5ec]"><Users className="h-3.5 w-3.5" /> Balances update from recorded payments only. Recording a part payment stays in the Payment form above, and this centre never posts money by itself.</p>
  </section>;
}

function CentreMetric({ icon: Icon, label, value, detail }: { icon: typeof Wallet; label: string; value: string; detail: string }) {
  return <div className="premium-card rounded-[1.25rem] p-4">
    <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#dff3e8] text-[#0b6b4f] dark:bg-[#0e3a2e] dark:text-[#6ee7b7]"><Icon className="h-4 w-4" /></span>
    <p className="mt-4 text-xl font-black tracking-[-0.03em] text-[#0b2350] dark:text-white">{value}</p>
    <p className="mt-1 text-xs font-extrabold text-[#0b2350] dark:text-[#f0cd78]">{label}</p>
    <p className="mt-1 text-[10px] leading-4 text-[#4d6076] dark:text-[#c9d5ec]">{detail}</p>
  </div>;
}

function Ageing({ label, value, danger = false }: { label: string; value: number; danger?: boolean }) {
  return <div className={`rounded-xl border p-3 ${danger && value > 0 ? "border-[#f0c9c3] bg-[#fff5f3] dark:border-[#7f3a4a] dark:bg-[#331a22]" : "border-[#e5e0d2] bg-[#fbf8f1] dark:border-[#2c4774] dark:bg-[#12294f]"}`}>
    <p className="text-sm font-black text-[#0b2350] dark:text-white">{currency(value)}</p>
    <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#4d6076] dark:text-[#c9d5ec]">{label}</p>
  </div>;
}
