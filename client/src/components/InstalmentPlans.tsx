import { useMemo, useState, type FormEvent } from "react";
import { Copy } from "@/components/icons";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  buildInstalmentSchedule,
  instalmentPlans,
  instalmentReminderText,
  type InstalmentCadence,
} from "@shared/instalmentPlanCore";

const currency = (amount: number) =>
  new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(amount || 0);

const inputClass =
  "min-h-12 w-full rounded-md border border-[#c6d1e3] bg-white px-3 text-base text-[#0b2350] outline-none focus:border-[#0b6b4f] dark:border-[#46618f] dark:bg-[#0a1d3d] dark:text-white sm:text-sm";
const labelClass = "grid gap-1.5 text-sm font-semibold text-[#0b2350] dark:text-white";
const quietClass = "text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]";

type PlanCase = {
  id: number;
  studentId: number;
  status: string;
  pausedReason?: string | null;
  outstanding: number;
};

export function InstalmentPlans({
  schoolId,
  cases,
  promises,
  studentName,
  onSaved,
}: {
  schoolId: number;
  cases: PlanCase[];
  promises: any[];
  studentName: (studentId: number) => string;
  onSaved: () => Promise<void> | void;
}) {
  const activeCases = cases.filter(item => item.status !== "settled" && item.status !== "closed" && item.status !== "disputed" && !item.pausedReason && item.outstanding > 0);
  const [caseId, setCaseId] = useState("");
  const [count, setCount] = useState("3");
  const [firstDueOn, setFirstDueOn] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [cadence, setCadence] = useState<InstalmentCadence>("monthly");
  const [discount, setDiscount] = useState("0");

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  const existing = useMemo(() => instalmentPlans(promises ?? [], today), [promises, today]);
  const caseById = useMemo(() => new Map(cases.map(item => [item.id, item])), [cases]);
  const selectedCase = activeCases.find(item => String(item.id) === caseId) ?? null;
  const selectedHasPlan = selectedCase ? existing.plans.some(plan => plan.caseId === selectedCase.id) : false;

  const preview = useMemo(() => {
    if (!selectedCase) return null;
    try {
      return {
        schedule: buildInstalmentSchedule({
          balance: selectedCase.outstanding,
          instalments: Number(count),
          firstDueOn,
          cadence,
          siblingDiscountPercent: Number(discount) || 0,
        }),
        error: null as string | null,
      };
    } catch (error) {
      return { schedule: null, error: error instanceof Error ? error.message : "Check the plan details." };
    }
  }, [selectedCase, count, firstDueOn, cadence, discount]);

  const save = trpc.nsos.cashAssurance.recordInstalmentPlan.useMutation({
    onSuccess: async result => {
      toast.success(`Instalment plan saved: ${result.instalments} part payments, first due ${result.firstDueOn}. Reminders stay manual, nothing was sent.`);
      await onSaved();
    },
    onError: error => toast.error(error.message),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedCase || !preview?.schedule) return toast.error(preview?.error ?? "Select a case first.");
    if (selectedHasPlan) return toast.error("This case already has an open instalment plan.");
    save.mutate({
      schoolId,
      caseId: selectedCase.id,
      instalments: Number(count),
      firstDueOn,
      cadence,
      siblingDiscountPercent: Number(discount) || 0,
    });
  };

  const copyReminder = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Reminder text copied. Paste it into WhatsApp or SMS yourself, nothing was sent.");
    } catch {
      toast.error("Copy failed on this device.");
    }
  };

  return (
    <section className="premium-card grid gap-5 overflow-hidden rounded-lg p-4 sm:p-6" aria-label="Instalment plans">
      <div>
        <p className="text-sm font-semibold text-[#0b6b4f] dark:text-[#6ee7b7]">Pay in parts</p>
        <p className="mt-1 text-xl font-semibold text-[#0b2350] dark:text-white">Instalment plans</p>
        <p className={`mt-1 ${quietClass}`}>
          Split a balance into dated part payments the parent promised. A sibling discount can lower the planned total for a second or later child.
          Recording a plan posts no payment and sends no message. Reminders are manual.
        </p>
      </div>

      {existing.plans.length > 0 && (
        <div className="grid gap-3">
          <p className="text-base font-semibold text-[#0b2350] dark:text-white">
            Open plans: {existing.summary.planCount} · {currency(existing.summary.totalPlanned)} planned
            {existing.summary.remindersDue > 0 ? ` · ${existing.summary.remindersDue} reminder${existing.summary.remindersDue === 1 ? "" : "s"} due` : ""}
          </p>
          {existing.plans.map(plan => {
            const owner = caseById.get(plan.caseId);
            const pupil = owner ? studentName(owner.studentId) : `Case #${plan.caseId}`;
            return (
              <div key={plan.caseId} className="rounded-lg border border-[#d0d9e7] bg-white p-4 dark:border-[#2c4774] dark:bg-[#0d2247]">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-semibold text-[#0b2350] dark:text-white">{pupil}</p>
                    <p className={quietClass}>
                      {currency(plan.totalPlanned)} in {plan.instalments.length} part payments
                      {plan.overdueCount > 0 ? ` · ${plan.overdueCount} overdue (${currency(plan.overdueAmount)})` : ""}
                    </p>
                  </div>
                  {plan.next && (
                    <button
                      type="button"
                      onClick={() =>
                        copyReminder(
                          instalmentReminderText({
                            pupilName: pupil,
                            amount: plan.next!.amount,
                            dueOn: plan.next!.dueOn,
                            index: plan.next!.index,
                            total: plan.next!.total,
                          }),
                        )
                      }
                      className="inline-flex min-h-12 items-center gap-2 rounded-md border border-[#a7b8d4] px-4 text-sm font-semibold text-[#0b2350] dark:border-[#46618f] dark:text-white"
                    >
                      <Copy className="h-4 w-4" /> Copy reminder
                    </button>
                  )}
                </div>
                <dl className="mt-3">
                  {plan.instalments.map(row => (
                    <div key={`${row.index}-${row.dueOn}`} className="flex min-h-12 items-center justify-between gap-4 border-t border-[#d7deeb] py-2.5 dark:border-[#2c4774]">
                      <dt className={quietClass}>
                        Instalment {row.index} of {row.total}
                        <span className="block text-xs">
                          Due {row.dueOn}
                          {row.state === "overdue" ? " · overdue" : row.state === "due_today" ? " · due today" : ` · in ${row.daysUntilDue} day${row.daysUntilDue === 1 ? "" : "s"}`}
                        </span>
                      </dt>
                      <dd className={`font-semibold tabular-nums ${row.state === "overdue" ? "text-[#8a3324] dark:text-[#fda4af]" : "text-[#0b2350] dark:text-white"}`}>
                        {currency(row.amount)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            );
          })}
        </div>
      )}

      <form onSubmit={submit} className="grid gap-4 rounded-lg border border-[#d0d9e7] bg-white p-4 dark:border-[#2c4774] dark:bg-[#0d2247] sm:p-5">
        <p className="text-base font-semibold text-[#0b2350] dark:text-white">Start a plan</p>
        {activeCases.length === 0 ? (
          <p className={quietClass}>Open a follow-up case for an outstanding invoice first, then come back here to split the balance into part payments.</p>
        ) : (
          <>
            <label className={labelClass}>
              Pupil case
              <select required className={inputClass} value={caseId} onChange={event => setCaseId(event.target.value)}>
                <option value="">Select case</option>
                {activeCases.map(item => (
                  <option key={item.id} value={item.id}>
                    {studentName(item.studentId)} · {currency(item.outstanding)} owed
                  </option>
                ))}
              </select>
            </label>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <label className={labelClass}>
                Part payments
                <input required type="number" min="2" max="12" step="1" className={inputClass} value={count} onChange={event => setCount(event.target.value)} />
              </label>
              <label className={labelClass}>
                First promise date
                <input required type="date" className={inputClass} value={firstDueOn} onChange={event => setFirstDueOn(event.target.value)} />
              </label>
              <label className={labelClass}>
                How often
                <select className={inputClass} value={cadence} onChange={event => setCadence(event.target.value as InstalmentCadence)}>
                  <option value="weekly">Every week</option>
                  <option value="fortnightly">Every two weeks</option>
                  <option value="monthly">Every month</option>
                </select>
              </label>
              <label className={labelClass}>
                Sibling discount %
                <input type="number" min="0" max="50" step="1" className={inputClass} value={discount} onChange={event => setDiscount(event.target.value)} />
              </label>
            </div>
            <p className={quietClass}>
              Sibling discount is for a second or later child in the school. It lowers the planned total here. Record the same discount on the invoice
              in the finance office, because a plan never edits an invoice by itself.
            </p>
            {selectedHasPlan && <p className="text-sm font-semibold text-[#8a3324] dark:text-[#fda4af]">This case already has an open instalment plan above.</p>}
            {preview?.error && <p className="text-sm font-semibold text-[#8a3324] dark:text-[#fda4af]">{preview.error}</p>}
            {preview?.schedule && (
              <div>
                <p className={quietClass}>
                  Balance {currency(preview.schedule.balance)}
                  {preview.schedule.discountAmount > 0
                    ? `, sibling discount ${currency(preview.schedule.discountAmount)}, payable ${currency(preview.schedule.payable)}`
                    : `, payable ${currency(preview.schedule.payable)}`}
                  .
                </p>
                <dl className="mt-2">
                  {preview.schedule.rows.map(row => (
                    <div key={row.index} className="flex min-h-12 items-center justify-between gap-4 border-t border-[#d7deeb] py-2.5 dark:border-[#2c4774]">
                      <dt className={quietClass}>
                        Instalment {row.index} of {row.total}
                        <span className="block text-xs">Promised by {row.dueOn}</span>
                      </dt>
                      <dd className="font-semibold tabular-nums text-[#0b2350] dark:text-white">{currency(row.amount)}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
            <button
              type="submit"
              disabled={!selectedCase || !preview?.schedule || selectedHasPlan || save.isPending}
              className="inline-flex min-h-12 w-fit items-center justify-center rounded-md bg-[#0b6b4f] px-5 text-sm font-semibold text-white hover:bg-[#084f3a] disabled:opacity-50"
            >
              {save.isPending ? "Saving plan..." : "Save instalment plan"}
            </button>
          </>
        )}
      </form>
    </section>
  );
}
