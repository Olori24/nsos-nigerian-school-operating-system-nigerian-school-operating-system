/**
 * Fee debtor centre aggregation for School OS.
 * Pure and tenant agnostic: callers must pass only one school's rows.
 * Draft and void invoices are not debts, so they never appear here.
 * Nothing here posts a payment, sends a message, or changes a balance.
 */

export type FeeDebtorInvoice = {
  id: number;
  studentId: number;
  invoiceNo: string;
  status: string;
  total: string | number;
  amountPaid: string | number;
  discount?: string | number | null;
  dueDate?: string | Date | null;
};

export type FeeDebtorStudent = {
  id: number;
  firstName: string;
  lastName: string;
  admissionNo?: string | null;
};

export type FeeDebtorCase = {
  id: number;
  studentId: number;
  status: string;
  priority: string;
  pausedReason?: string | null;
};

export type FeeDebtorPromise = {
  caseId: number;
  promisedAmount: string | number;
  promisedOn: string | Date;
  status?: string | null;
  createdAt?: string | Date | null;
};

export type FeeDebtorCentreInput = {
  /** Africa/Lagos calendar date, yyyy-mm-dd. */
  today: string;
  invoices: FeeDebtorInvoice[];
  students: FeeDebtorStudent[];
  /** studentId -> class display name, from the latest active enrolment. */
  classByStudent?: Record<number, string>;
  /** studentId -> primary guardian display name and phone, when recorded. */
  guardianByStudent?: Record<number, { name: string; phone: string | null }>;
  cases?: FeeDebtorCase[];
  /** invoiceId -> caseId for invoices linked to a case. */
  caseIdByInvoice?: Record<number, number>;
  promises?: FeeDebtorPromise[];
  /** Cap on debtor rows returned, sorted worst first. Totals stay complete. */
  limit?: number;
};

const round2 = (value: number) => Math.round(value * 100) / 100;

function dateOnly(value: string | Date | null | undefined): string | null {
  if (!value) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10) || null;
}

function daysBetween(from: string, to: string) {
  return Math.floor((Date.parse(to) - Date.parse(from)) / 86400000);
}

export function buildFeeDebtorCentre(input: FeeDebtorCentreInput) {
  const today = input.today;
  const issued = input.invoices.filter(invoice => invoice.status !== "void" && invoice.status !== "draft");
  const studentById = new Map(input.students.map(student => [student.id, student]));
  const activeCaseByStudent = new Map<number, FeeDebtorCase>();
  for (const item of input.cases ?? []) {
    if (item.status === "settled" || item.status === "closed") continue;
    if (!activeCaseByStudent.has(item.studentId)) activeCaseByStudent.set(item.studentId, item);
  }
  const caseById = new Map((input.cases ?? []).map(item => [item.id, item]));

  const ageing = { current: 0, days1to30: 0, days31to60: 0, over60: 0 };
  let billed = 0;
  let collected = 0;
  let discounts = 0;

  type DebtorDraft = {
    studentId: number;
    billed: number;
    paid: number;
    outstanding: number;
    overdue: number;
    discount: number;
    invoiceCount: number;
    partPaidInvoices: number;
    untouchedInvoices: number;
    oldestDueDate: string | null;
    dueToday: boolean;
    largestInvoice: { id: number; invoiceNo: string; outstanding: number } | null;
  };
  const byStudent = new Map<number, DebtorDraft>();

  for (const invoice of issued) {
    const total = Number(invoice.total) || 0;
    const paid = Math.min(Number(invoice.amountPaid) || 0, total);
    const outstanding = round2(Math.max(0, total - paid));
    billed += total;
    collected += paid;
    discounts += Number(invoice.discount ?? 0) || 0;
    if (outstanding <= 0.009) continue;
    const due = dateOnly(invoice.dueDate);
    const overdueDays = due ? daysBetween(due, today) : 0;
    if (!due || overdueDays <= 0) ageing.current += outstanding;
    else if (overdueDays <= 30) ageing.days1to30 += outstanding;
    else if (overdueDays <= 60) ageing.days31to60 += outstanding;
    else ageing.over60 += outstanding;

    const draft = byStudent.get(invoice.studentId) ?? {
      studentId: invoice.studentId,
      billed: 0,
      paid: 0,
      outstanding: 0,
      overdue: 0,
      discount: 0,
      invoiceCount: 0,
      partPaidInvoices: 0,
      untouchedInvoices: 0,
      oldestDueDate: null,
      dueToday: false,
      largestInvoice: null,
    };
    draft.billed += total;
    draft.paid += paid;
    draft.outstanding += outstanding;
    draft.discount += Number(invoice.discount ?? 0) || 0;
    draft.invoiceCount += 1;
    if (paid > 0.009) draft.partPaidInvoices += 1;
    else draft.untouchedInvoices += 1;
    if (due && overdueDays > 0) {
      draft.overdue += outstanding;
      if (!draft.oldestDueDate || due < draft.oldestDueDate) draft.oldestDueDate = due;
    }
    if (due === today) draft.dueToday = true;
    if (!draft.largestInvoice || outstanding > draft.largestInvoice.outstanding) {
      draft.largestInvoice = { id: invoice.id, invoiceNo: invoice.invoiceNo, outstanding };
    }
    byStudent.set(invoice.studentId, draft);
  }

  // Latest open promise per student, through their active case.
  const promiseByStudent = new Map<number, { amount: number; promisedOn: string; dueNow: boolean }>();
  const sortedPromises = [...(input.promises ?? [])].sort((a, b) => {
    const left = dateOnly(a.createdAt) ?? dateOnly(a.promisedOn) ?? "";
    const right = dateOnly(b.createdAt) ?? dateOnly(b.promisedOn) ?? "";
    return right.localeCompare(left);
  });
  for (const promise of sortedPromises) {
    if (promise.status && promise.status !== "open") continue;
    const ownerCase = caseById.get(promise.caseId);
    if (!ownerCase || ownerCase.status === "settled" || ownerCase.status === "closed") continue;
    if (promiseByStudent.has(ownerCase.studentId)) continue;
    const promisedOn = dateOnly(promise.promisedOn);
    if (!promisedOn) continue;
    promiseByStudent.set(ownerCase.studentId, {
      amount: round2(Number(promise.promisedAmount) || 0),
      promisedOn,
      dueNow: promisedOn <= today && ownerCase.status !== "disputed" && !ownerCase.pausedReason,
    });
  }

  const debtors = Array.from(byStudent.values()).map(draft => {
    const student = studentById.get(draft.studentId);
    const activeCase = activeCaseByStudent.get(draft.studentId) ?? null;
    const promise = promiseByStudent.get(draft.studentId) ?? null;
    const largestCaseId = draft.largestInvoice ? input.caseIdByInvoice?.[draft.largestInvoice.id] : undefined;
    return {
      studentId: draft.studentId,
      name: student ? `${student.firstName} ${student.lastName}` : `Student #${draft.studentId}`,
      admissionNo: student?.admissionNo ?? null,
      className: input.classByStudent?.[draft.studentId] ?? "No class recorded",
      guardianName: input.guardianByStudent?.[draft.studentId]?.name ?? null,
      guardianPhone: input.guardianByStudent?.[draft.studentId]?.phone ?? null,
      billed: round2(draft.billed),
      paid: round2(draft.paid),
      outstanding: round2(draft.outstanding),
      overdue: round2(draft.overdue),
      discount: round2(draft.discount),
      invoiceCount: draft.invoiceCount,
      partPaidInvoices: draft.partPaidInvoices,
      untouchedInvoices: draft.untouchedInvoices,
      paidPercent: draft.billed > 0 ? round2((draft.paid / draft.billed) * 100) : 0,
      oldestDueDate: draft.oldestDueDate,
      overdueDays: draft.oldestDueDate ? daysBetween(draft.oldestDueDate, today) : 0,
      dueToday: draft.dueToday,
      promise,
      caseId: activeCase?.id ?? null,
      caseStatus: activeCase?.status ?? null,
      casePriority: activeCase?.priority ?? null,
      followUpPaused: Boolean(activeCase?.pausedReason) || activeCase?.status === "disputed",
      largestInvoice: draft.largestInvoice,
      largestInvoiceHasCase: Boolean(largestCaseId && caseById.get(largestCaseId) && !["settled", "closed"].includes(caseById.get(largestCaseId)!.status)),
    };
  }).sort((a, b) => b.overdue - a.overdue || b.outstanding - a.outstanding || a.name.localeCompare(b.name));

  const byClassMap = new Map<string, { className: string; debtors: number; outstanding: number; overdue: number; billed: number; paid: number }>();
  for (const debtor of debtors) {
    const row = byClassMap.get(debtor.className) ?? { className: debtor.className, debtors: 0, outstanding: 0, overdue: 0, billed: 0, paid: 0 };
    row.debtors += 1;
    row.outstanding += debtor.outstanding;
    row.overdue += debtor.overdue;
    row.billed += debtor.billed;
    row.paid += debtor.paid;
    byClassMap.set(debtor.className, row);
  }
  const byClass = Array.from(byClassMap.values())
    .map(row => ({ ...row, outstanding: round2(row.outstanding), overdue: round2(row.overdue), billed: round2(row.billed), paid: round2(row.paid) }))
    .sort((a, b) => b.outstanding - a.outstanding);

  const defaultersToday = debtors.filter(debtor => debtor.dueToday || debtor.promise?.dueNow);
  const outstanding = round2(debtors.reduce((sum, debtor) => sum + debtor.outstanding, 0));
  const limit = Math.max(1, input.limit ?? 500);

  return {
    today,
    summary: {
      billed: round2(billed),
      collected: round2(collected),
      outstanding,
      overdue: round2(debtors.reduce((sum, debtor) => sum + debtor.overdue, 0)),
      discounts: round2(discounts),
      collectionRate: billed > 0 ? round2((collected / billed) * 100) : 0,
      debtorCount: debtors.length,
      outstandingInvoices: debtors.reduce((sum, debtor) => sum + debtor.invoiceCount, 0),
      partPaidDebtors: debtors.filter(debtor => debtor.paid > 0.009).length,
      untouchedDebtors: debtors.filter(debtor => debtor.paid <= 0.009).length,
      withoutCase: debtors.filter(debtor => !debtor.caseId).length,
      promiseDueCount: debtors.filter(debtor => debtor.promise?.dueNow).length,
      dueTodayCount: debtors.filter(debtor => debtor.dueToday).length,
      defaultersTodayCount: defaultersToday.length,
      defaultersTodayAmount: round2(defaultersToday.reduce((sum, debtor) => sum + debtor.outstanding, 0)),
    },
    ageing: {
      current: round2(ageing.current),
      days1to30: round2(ageing.days1to30),
      days31to60: round2(ageing.days31to60),
      over60: round2(ageing.over60),
    },
    byClass,
    debtors: debtors.slice(0, limit),
    debtorsTruncated: debtors.length > limit,
  };
}
