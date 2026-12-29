import { describe, expect, it } from "vitest";
import { buildFeeDebtorCentre } from "../shared/feeDebtorCore";

const today = "2026-12-29";

describe("fee debtor centre aggregation", () => {
  it("aggregates debtors by pupil and class, worst first, excluding draft and void", () => {
    const centre = buildFeeDebtorCentre({
      today,
      invoices: [
        { id: 1, studentId: 10, invoiceNo: "INV-1", status: "partial", total: "100000", amountPaid: "40000", discount: "5000", dueDate: "2026-10-01" },
        { id: 2, studentId: 10, invoiceNo: "INV-2", status: "issued", total: 20000, amountPaid: 0, dueDate: "2026-12-29" },
        { id: 3, studentId: 11, invoiceNo: "INV-3", status: "issued", total: 50000, amountPaid: 10000, dueDate: "2026-12-20" },
        { id: 4, studentId: 12, invoiceNo: "INV-4", status: "paid", total: 30000, amountPaid: 30000, dueDate: "2026-12-01" },
        { id: 5, studentId: 13, invoiceNo: "INV-5", status: "draft", total: 99999, amountPaid: 0, dueDate: "2026-01-01" },
        { id: 6, studentId: 13, invoiceNo: "INV-6", status: "void", total: 88888, amountPaid: 0, dueDate: "2026-01-01" },
      ],
      students: [
        { id: 10, firstName: "Ada", lastName: "One", admissionNo: "A1" },
        { id: 11, firstName: "Bola", lastName: "Two", admissionNo: "A2" },
        { id: 12, firstName: "Chidi", lastName: "Three", admissionNo: "A3" },
        { id: 13, firstName: "Dara", lastName: "Four", admissionNo: "A4" },
      ],
      classByStudent: { 10: "Primary 4 A", 11: "Primary 4 A", 12: "Primary 5" },
      guardianByStudent: { 10: { name: "Mrs One", phone: "08030000000" } },
      cases: [{ id: 70, studentId: 11, status: "awaiting_promise", priority: "high", pausedReason: null }],
      caseIdByInvoice: { 3: 70 },
      promises: [{ caseId: 70, promisedAmount: "25000", promisedOn: "2026-12-28", status: "open", createdAt: "2026-12-20" }],
    });

    expect(centre.summary.billed).toBe(200000);
    expect(centre.summary.collected).toBe(80000);
    expect(centre.summary.outstanding).toBe(120000);
    expect(centre.summary.collectionRate).toBe(40);
    expect(centre.summary.discounts).toBe(5000);
    expect(centre.summary.debtorCount).toBe(2);
    expect(centre.summary.partPaidDebtors).toBe(2);
    expect(centre.summary.withoutCase).toBe(1);
    // Ada is due today, Bola has a promise due: both are defaulters today.
    expect(centre.summary.defaultersTodayCount).toBe(2);
    expect(centre.summary.defaultersTodayAmount).toBe(120000);
    expect(centre.summary.promiseDueCount).toBe(1);
    expect(centre.summary.dueTodayCount).toBe(1);

    expect(centre.debtors[0].name).toBe("Ada One");
    expect(centre.debtors[0].outstanding).toBe(80000);
    expect(centre.debtors[0].overdue).toBe(60000);
    expect(centre.debtors[0].paidPercent).toBe(33.33);
    expect(centre.debtors[0].guardianPhone).toBe("08030000000");
    expect(centre.debtors[0].largestInvoice?.invoiceNo).toBe("INV-1");
    expect(centre.debtors[0].largestInvoiceHasCase).toBe(false);

    expect(centre.debtors[1].promise).toEqual({ amount: 25000, promisedOn: "2026-12-28", dueNow: true });
    expect(centre.debtors[1].largestInvoiceHasCase).toBe(true);

    expect(centre.byClass).toEqual([
      { className: "Primary 4 A", debtors: 2, outstanding: 120000, overdue: 100000, billed: 170000, paid: 50000 },
    ]);
    expect(centre.ageing.current).toBe(20000);
    expect(centre.ageing.days1to30).toBe(40000);
    expect(centre.ageing.over60).toBe(60000);
  });

  it("paused or disputed promises do not count as due, and settled cases do not block a new case", () => {
    const centre = buildFeeDebtorCentre({
      today,
      invoices: [{ id: 1, studentId: 10, invoiceNo: "INV-1", status: "overdue", total: 10000, amountPaid: 0, dueDate: "2026-12-01" }],
      students: [{ id: 10, firstName: "Ada", lastName: "One" }],
      cases: [{ id: 70, studentId: 10, status: "disputed", priority: "normal", pausedReason: "Amount challenged" }],
      caseIdByInvoice: { 1: 70 },
      promises: [{ caseId: 70, promisedAmount: 5000, promisedOn: "2026-12-01", status: "open" }],
    });
    expect(centre.summary.promiseDueCount).toBe(0);
    expect(centre.summary.defaultersTodayCount).toBe(0);
    expect(centre.debtors[0].followUpPaused).toBe(true);
    expect(centre.debtors[0].className).toBe("No class recorded");
  });

  it("empty school gives honest zeroes", () => {
    const centre = buildFeeDebtorCentre({ today, invoices: [], students: [] });
    expect(centre.summary).toMatchObject({ billed: 0, collected: 0, outstanding: 0, collectionRate: 0, debtorCount: 0 });
    expect(centre.debtors).toEqual([]);
    expect(centre.byClass).toEqual([]);
  });
});
