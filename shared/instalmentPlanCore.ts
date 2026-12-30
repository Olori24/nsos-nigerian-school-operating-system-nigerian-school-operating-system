/**
 * Instalment plans for School OS fees.
 * Pure and tenant agnostic: callers pass one school's rows only.
 * A plan splits an outstanding balance into dated part payments (promises).
 * Nothing here posts a payment, changes an invoice, or sends a message.
 * Reminders are manual: finance copies the text or approves a queue proposal.
 */

export type InstalmentCadence = "weekly" | "fortnightly" | "monthly";

export type InstalmentScheduleInput = {
  /** Outstanding balance in NGN before any sibling discount. */
  balance: number;
  /** Number of part payments, 2 to 12. */
  instalments: number;
  /** First promise date, yyyy-mm-dd. */
  firstDueOn: string;
  cadence: InstalmentCadence;
  /**
   * Sibling discount percent for a second or later child, 0 to 50.
   * Finance confirms eligibility. The discount is shown on the plan and must
   * also be recorded on the invoice by finance; a plan never edits an invoice.
   */
  siblingDiscountPercent?: number;
};

export type InstalmentRow = {
  index: number;
  total: number;
  amount: number;
  dueOn: string;
  note: string;
};

const round2 = (value: number) => Math.round(value * 100) / 100;

function parseDate(value: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new Error("Use a date like 2027-01-15.");
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new Error("That date is not a real calendar date.");
  }
  return date;
}

function addCadence(first: Date, cadence: InstalmentCadence, step: number): string {
  const date = new Date(first.getTime());
  if (cadence === "weekly") date.setUTCDate(date.getUTCDate() + step * 7);
  else if (cadence === "fortnightly") date.setUTCDate(date.getUTCDate() + step * 14);
  else {
    const day = date.getUTCDate();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + step);
    const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
    date.setUTCDate(Math.min(day, lastDay));
  }
  return date.toISOString().slice(0, 10);
}

export function buildInstalmentSchedule(input: InstalmentScheduleInput) {
  const balance = round2(Number(input.balance) || 0);
  if (balance <= 0) throw new Error("An instalment plan needs an outstanding balance above zero.");
  const count = Math.trunc(Number(input.instalments) || 0);
  if (count < 2 || count > 12) throw new Error("Choose between 2 and 12 instalments.");
  const discountPercent = Number(input.siblingDiscountPercent ?? 0) || 0;
  if (discountPercent < 0 || discountPercent > 50) throw new Error("Sibling discount must be between 0 and 50 percent.");
  const first = parseDate(input.firstDueOn);

  const discountAmount = round2((balance * discountPercent) / 100);
  const payable = round2(balance - discountAmount);
  if (payable <= 0) throw new Error("The discount leaves nothing to pay. Record it on the invoice instead.");

  const each = Math.floor((payable / count) * 100) / 100;
  const rows: InstalmentRow[] = Array.from({ length: count }, (_, position) => {
    const amount = position === count - 1 ? round2(payable - each * (count - 1)) : each;
    return {
      index: position + 1,
      total: count,
      amount,
      dueOn: addCadence(first, input.cadence, position),
      note: `Instalment plan ${position + 1}/${count} · ${input.cadence}${discountPercent > 0 ? ` · sibling discount ${discountPercent}% agreed` : ""}`,
    };
  });

  return { balance, discountPercent, discountAmount, payable, cadence: input.cadence, rows };
}

/**
 * Family sibling discount preview: the highest fee is paid in full,
 * every other child gets the discount percent off.
 */
export function siblingDiscountPreview(childBalances: number[], discountPercent: number) {
  const percent = Number(discountPercent) || 0;
  if (percent < 0 || percent > 50) throw new Error("Sibling discount must be between 0 and 50 percent.");
  const sorted = [...childBalances].map(value => round2(Number(value) || 0)).filter(value => value > 0).sort((a, b) => b - a);
  const children = sorted.map((balance, position) => {
    const discount = position === 0 ? 0 : round2((balance * percent) / 100);
    return { balance, discount, payable: round2(balance - discount), discounted: position > 0 && percent > 0 };
  });
  return {
    children,
    familyBalance: round2(children.reduce((sum, child) => sum + child.balance, 0)),
    familyDiscount: round2(children.reduce((sum, child) => sum + child.discount, 0)),
    familyPayable: round2(children.reduce((sum, child) => sum + child.payable, 0)),
  };
}

export type InstalmentPromise = {
  id?: number;
  caseId: number;
  promisedAmount: string | number;
  promisedOn: string | Date;
  status?: string | null;
  note?: string | null;
};

const NOTE_PATTERN = /^Instalment plan (\d+)\/(\d+)\b/;

export function isInstalmentPromise(promise: InstalmentPromise) {
  return NOTE_PATTERN.test(String(promise.note ?? ""));
}

function dateOnly(value: string | Date) {
  return value instanceof Date ? value.toISOString().slice(0, 10) : String(value).slice(0, 10);
}

function daysBetween(from: string, to: string) {
  return Math.floor((Date.parse(to) - Date.parse(from)) / 86400000);
}

/**
 * Group open instalment promises into plans per case, with the next due
 * instalment and a manual reminder list (overdue or due within 3 days).
 */
export function instalmentPlans(promises: InstalmentPromise[], today: string) {
  parseDate(today);
  const byCase = new Map<number, InstalmentPromise[]>();
  for (const promise of promises) {
    if (promise.status && promise.status !== "open") continue;
    if (!isInstalmentPromise(promise)) continue;
    byCase.set(promise.caseId, [...(byCase.get(promise.caseId) ?? []), promise]);
  }

  const plans = Array.from(byCase.entries()).map(([caseId, rows]) => {
    const instalments = rows
      .map(row => {
        const match = NOTE_PATTERN.exec(String(row.note ?? ""));
        const dueOn = dateOnly(row.promisedOn);
        const days = daysBetween(today, dueOn);
        return {
          promiseId: row.id ?? null,
          index: Number(match?.[1] ?? 0),
          total: Number(match?.[2] ?? rows.length),
          amount: round2(Number(row.promisedAmount) || 0),
          dueOn,
          state: days < 0 ? ("overdue" as const) : days === 0 ? ("due_today" as const) : ("upcoming" as const),
          daysUntilDue: days,
        };
      })
      .sort((a, b) => a.dueOn.localeCompare(b.dueOn) || a.index - b.index);
    const next = instalments[0] ?? null;
    return {
      caseId,
      instalments,
      totalPlanned: round2(instalments.reduce((sum, row) => sum + row.amount, 0)),
      overdueCount: instalments.filter(row => row.state === "overdue").length,
      overdueAmount: round2(instalments.filter(row => row.state === "overdue").reduce((sum, row) => sum + row.amount, 0)),
      next,
      reminderDue: Boolean(next && next.daysUntilDue <= 3),
    };
  }).sort((a, b) => (a.next?.dueOn ?? "").localeCompare(b.next?.dueOn ?? ""));

  return {
    plans,
    summary: {
      planCount: plans.length,
      totalPlanned: round2(plans.reduce((sum, plan) => sum + plan.totalPlanned, 0)),
      overduePlans: plans.filter(plan => plan.overdueCount > 0).length,
      remindersDue: plans.filter(plan => plan.reminderDue).length,
    },
  };
}

/** Manual reminder text for finance to copy into WhatsApp or SMS. Nothing sends itself. */
export function instalmentReminderText(input: {
  guardianName?: string | null;
  pupilName: string;
  amount: number;
  dueOn: string;
  index: number;
  total: number;
  schoolName?: string | null;
}) {
  const amount = new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(input.amount || 0);
  const school = input.schoolName?.trim() ? ` from ${input.schoolName.trim()}` : " from the school finance office";
  return `Good day ${input.guardianName?.trim() || "parent or guardian"}, this is a gentle reminder${school}. Instalment ${input.index} of ${input.total} for ${input.pupilName} is ${amount}, due on ${input.dueOn}. Please contact the school finance office if you need to discuss the plan. Thank you.`;
}
