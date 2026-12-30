import { useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  bankScheduleCsv,
  calculatePayrollLine,
  defaultPayrollRates,
  payrollTotals,
  type PayrollLineInput,
  type PayrollRates,
  type PayrollStatus,
} from "@shared/payrollCore";

const inputClass =
  "min-h-12 w-full rounded-lg border border-[#c9d8e8] bg-white px-3 text-sm tabular-nums text-[#0b2350] outline-none focus:border-[#0b6b4f] dark:border-white/20 dark:bg-white/5 dark:text-white";
const buttonClass =
  "min-h-12 rounded-lg bg-[#0b6b4f] px-4 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50";
const quietButton =
  "min-h-12 rounded-lg border border-[#0b2350]/25 px-4 text-sm font-bold text-[#0b2350] disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/30 dark:text-white";
const money = (amount: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format(amount || 0);

type DraftLine = PayrollLineInput & { key: number };

export function PayrollWorkbench({ schoolId, staff, schoolName }: { schoolId: number; staff: any[]; schoolName: string }) {
  const utils = trpc.useUtils();
  const runs = trpc.nsos.ops.payrollRuns.useQuery({ schoolId });
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [rates, setRates] = useState<PayrollRates>(defaultPayrollRates);
  const [lines, setLines] = useState<DraftLine[]>([]);
  const [status, setStatus] = useState<PayrollStatus>("draft");
  const refresh = async () => utils.nsos.ops.payrollRuns.invalidate({ schoolId });
  const save = trpc.nsos.ops.savePayrollRun.useMutation({
    onSuccess: async () => { toast.success("Payroll draft saved. No bank payment was sent."); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const setRunStatus = trpc.nsos.ops.setPayrollStatus.useMutation({
    onSuccess: async result => { setStatus(result.status as PayrollStatus); toast.success(`Payroll marked ${result.status}. School OS sent no bank payment.`); await refresh(); },
    onError: error => toast.error(error.message),
  });

  const staffById = useMemo(() => new Map(staff.map(item => [item.id, item])), [staff]);
  const calculated = useMemo(
    () => lines.flatMap(line => {
      const person = staffById.get(line.staffId);
      if (!person) return [];
      return [calculatePayrollLine({
        ...line,
        staffName: `${person.firstName} ${person.lastName}`,
        employeeNo: person.employeeNo,
        jobTitle: person.jobTitle,
      }, rates)];
    }),
    [lines, rates, staffById],
  );
  const totals = payrollTotals(calculated);
  const locked = status !== "draft";

  const loadRun = (run: any) => {
    setMonth(run.month);
    setRates(run.rates ?? defaultPayrollRates);
    setStatus(run.status ?? "draft");
    setLines((run.lines ?? []).map((line: any, index: number) => ({
      key: Date.now() + index,
      staffId: line.staffId,
      basicSalary: line.basicSalary,
      allowances: line.allowances,
      otherDeductions: line.otherDeductions,
      bankName: line.bankName ?? "",
      accountName: line.accountName ?? "",
      accountNumber: line.accountNumber ?? "",
    })));
  };

  const addStaff = () => {
    const used = new Set(lines.map(line => line.staffId));
    const next = staff.find(item => item.employmentStatus !== "exited" && !used.has(item.id));
    if (!next) return toast.error(staff.length ? "Every available staff member is already in this run." : "Add staff profiles first. Payroll never invents staff.");
    setLines(current => [...current, { key: Date.now(), staffId: next.id, basicSalary: 0, allowances: 0, otherDeductions: 0, bankName: "", accountName: "", accountNumber: "" }]);
  };

  const updateLine = (key: number, patch: Partial<DraftLine>) =>
    setLines(current => current.map(line => (line.key === key ? { ...line, ...patch } : line)));

  const downloadBankSchedule = () => {
    const blob = new Blob([bankScheduleCsv(month, calculated)], { type: "text/csv" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = `payroll-bank-schedule-${month}.csv`;
    anchor.click();
    URL.revokeObjectURL(href);
    toast.success("Bank schedule CSV downloaded. Upload it to your bank yourself, nothing was sent.");
  };

  return (
    <section id="feature-payroll" className="grid gap-5 rounded-lg border border-[#d7e2ef] bg-white p-5 text-[#0b2350] dark:border-white/15 dark:bg-[#0d1f3c] dark:text-white sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Payroll</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-[#52688b] dark:text-white/70">
            Monthly salary planning with allowances, deductions, PAYE and pension. Planning records only: no bank payment is sent, no tax filing is made. Ask your accountant to review rates before paying.
          </p>
        </div>
        <span className="rounded-full bg-[#e7f5f0] px-3 py-1 text-xs font-bold capitalize text-[#0b6b4f] dark:bg-white/10 dark:text-emerald-200">{status}</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="grid gap-1 text-xs font-bold">Payroll month
          <input aria-label="Payroll month" type="month" className={inputClass} value={month} onChange={event => { setMonth(event.target.value); setStatus("draft"); }} />
        </label>
        <label className="grid gap-1 text-xs font-bold">Pension rate percent
          <input aria-label="Pension rate percent" type="number" min="0" max="50" step="0.1" className={inputClass} value={rates.pensionRatePercent} disabled={locked} onChange={event => setRates({ ...rates, pensionRatePercent: Number(event.target.value) })} />
        </label>
        <label className="grid gap-1 text-xs font-bold">PAYE method
          <select aria-label="PAYE method" className={inputClass} value={rates.payeMode} disabled={locked} onChange={event => setRates({ ...rates, payeMode: event.target.value as PayrollRates["payeMode"] })}>
            <option value="bands">Nigeria bands estimate</option>
            <option value="rate">Flat rate set by school</option>
          </select>
        </label>
        <label className="grid gap-1 text-xs font-bold">PAYE flat rate percent
          <input aria-label="PAYE flat rate percent" type="number" min="0" max="60" step="0.1" className={inputClass} value={rates.payeRatePercent} disabled={locked || rates.payeMode !== "rate"} onChange={event => setRates({ ...rates, payeRatePercent: Number(event.target.value) })} />
        </label>
        <label className="grid gap-1 text-xs font-bold">Saved runs
          <select aria-label="Saved payroll runs" className={inputClass} value="" onChange={event => { const run = runs.data?.find((item: any) => item.month === event.target.value); if (run) loadRun(run); }}>
            <option value="">{runs.isLoading ? "Loading runs" : "Open a saved month"}</option>
            {(runs.data ?? []).map((run: any) => <option key={run.month} value={run.month}>{run.month}, {run.status}, net {money(run.totals?.netPay ?? 0)}</option>)}
          </select>
        </label>
      </div>

      {lines.length === 0 ? (
        <p className="rounded-lg bg-[#f3f7fb] p-4 text-sm dark:bg-white/5">No staff in this run yet. Add real staff and enter salary yourself. School OS never invents staff or salary.</p>
      ) : (
        <div className="grid gap-4">
          {lines.map((line, index) => {
            const result = calculated[index];
            return (
              <div key={line.key} className="grid gap-3 rounded-lg border border-[#d7e2ef] p-4 dark:border-white/15 lg:grid-cols-4">
                <label className="grid gap-1 text-xs font-bold">Staff member
                  <select aria-label="Staff member" className={inputClass} value={line.staffId} disabled={locked} onChange={event => updateLine(line.key, { staffId: Number(event.target.value) })}>
                    {staff.filter(item => item.employmentStatus !== "exited").map(item => <option key={item.id} value={item.id}>{item.firstName} {item.lastName}, {item.jobTitle}</option>)}
                  </select>
                </label>
                {([
                  ["basicSalary", "Basic salary NGN"],
                  ["allowances", "Allowances NGN"],
                  ["otherDeductions", "Other deductions NGN"],
                ] as const).map(([field, label]) => (
                  <label key={field} className="grid gap-1 text-xs font-bold">{label}
                    <input aria-label={label} type="number" min="0" className={inputClass} value={line[field] || ""} disabled={locked} onChange={event => updateLine(line.key, { [field]: Number(event.target.value) })} />
                  </label>
                ))}
                <label className="grid gap-1 text-xs font-bold">Bank name
                  <input aria-label="Bank name" className={inputClass} value={line.bankName ?? ""} disabled={locked} onChange={event => updateLine(line.key, { bankName: event.target.value })} />
                </label>
                <label className="grid gap-1 text-xs font-bold">Account name
                  <input aria-label="Account name" className={inputClass} value={line.accountName ?? ""} disabled={locked} onChange={event => updateLine(line.key, { accountName: event.target.value })} />
                </label>
                <label className="grid gap-1 text-xs font-bold">Account number
                  <input aria-label="Account number" inputMode="numeric" className={inputClass} value={line.accountNumber ?? ""} disabled={locked} onChange={event => updateLine(line.key, { accountNumber: event.target.value })} />
                </label>
                <div className="grid content-end gap-1 text-sm tabular-nums">
                  <p>Gross {money(result?.grossPay ?? 0)}, pension {money(result?.pension ?? 0)}, PAYE {money(result?.paye ?? 0)}</p>
                  <p className="font-bold text-[#0b6b4f] dark:text-emerald-200">Net pay {money(result?.netPay ?? 0)}</p>
                  {!locked && <button type="button" className="min-h-12 text-left text-sm font-bold text-red-700 dark:text-red-300" onClick={() => setLines(current => current.filter(item => item.key !== line.key))}>Remove from run</button>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid gap-2 rounded-lg bg-[#0b2350] p-4 text-white tabular-nums sm:grid-cols-4">
        <p>Staff<br /><strong>{totals.staffCount}</strong></p>
        <p>Gross pay<br /><strong>{money(totals.grossPay)}</strong></p>
        <p>Deductions<br /><strong>{money(totals.totalDeductions)}</strong></p>
        <p>Net pay<br /><strong>{money(totals.netPay)}</strong></p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button type="button" className={quietButton} disabled={locked} onClick={addStaff}>Add staff member</button>
        <button type="button" className={buttonClass} disabled={locked || save.isPending || !lines.length} onClick={() => save.mutate({ schoolId, month, rates, lines: lines.map(({ key: _key, ...line }) => line) })}>Save draft</button>
        {status === "draft" && <button type="button" className={quietButton} disabled={setRunStatus.isPending || !lines.length} onClick={() => setRunStatus.mutate({ schoolId, month, status: "approved" })}>Approve payroll</button>}
        {status === "approved" && <>
          <button type="button" className={buttonClass} disabled={setRunStatus.isPending} onClick={() => setRunStatus.mutate({ schoolId, month, status: "paid", paidOn: new Date().toISOString().slice(0, 10) })}>Mark paid by school</button>
          <button type="button" className={quietButton} disabled={setRunStatus.isPending} onClick={() => setRunStatus.mutate({ schoolId, month, status: "draft" })}>Return to draft</button>
        </>}
        <button type="button" className={quietButton} disabled={!calculated.length} onClick={downloadBankSchedule}>Download bank schedule CSV</button>
        <button type="button" className={quietButton} disabled={!calculated.length} onClick={() => window.print()}>Print payslips</button>
      </div>

      {calculated.length > 0 && (
        <div className="grid gap-4 print:block">
          {calculated.map(line => (
            <article key={line.staffId} className="rounded-lg border border-[#d7e2ef] p-5 tabular-nums dark:border-white/15 print:mb-6 print:break-inside-avoid">
              <h3 className="font-bold">{schoolName} payslip, {month}</h3>
              <p className="mt-1 text-sm">{line.staffName}, {line.jobTitle}, {line.employeeNo}</p>
              <dl className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
                <div>Basic salary: {money(line.basicSalary)}</div>
                <div>Allowances: {money(line.allowances)}</div>
                <div>Gross pay: {money(line.grossPay)}</div>
                <div>Pension: {money(line.pension)}</div>
                <div>PAYE: {money(line.paye)}</div>
                <div>Other deductions: {money(line.otherDeductions)}</div>
                <div className="font-bold">Net pay: {money(line.netPay)}</div>
                <div>Status: {status}</div>
              </dl>
              <p className="mt-3 text-xs text-[#52688b] dark:text-white/70">Planning record only. No bank payment was sent by School OS and no tax filing was made.</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
