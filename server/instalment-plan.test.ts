import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  buildInstalmentSchedule,
  instalmentPlans,
  instalmentReminderText,
  siblingDiscountPreview,
} from "../shared/instalmentPlanCore";

describe("instalment schedule", () => {
  it("splits a balance into equal monthly part payments with promise dates", () => {
    const schedule = buildInstalmentSchedule({ balance: 90000, instalments: 3, firstDueOn: "2027-01-15", cadence: "monthly" });
    expect(schedule.payable).toBe(90000);
    expect(schedule.discountAmount).toBe(0);
    expect(schedule.rows.map(row => row.amount)).toEqual([30000, 30000, 30000]);
    expect(schedule.rows.map(row => row.dueOn)).toEqual(["2027-01-15", "2027-02-15", "2027-03-15"]);
    expect(schedule.rows[0].note).toContain("Instalment plan 1/3");
  });

  it("puts the rounding remainder on the last instalment and never loses a kobo", () => {
    const schedule = buildInstalmentSchedule({ balance: 100000, instalments: 3, firstDueOn: "2027-01-31", cadence: "monthly" });
    expect(schedule.rows.reduce((sum, row) => sum + row.amount, 0)).toBe(100000);
    expect(schedule.rows[2].amount).toBe(33333.34);
    // Month end clamps instead of spilling into March.
    expect(schedule.rows.map(row => row.dueOn)).toEqual(["2027-01-31", "2027-02-28", "2027-03-31"]);
  });

  it("supports weekly and fortnightly cadence", () => {
    const weekly = buildInstalmentSchedule({ balance: 20000, instalments: 2, firstDueOn: "2027-01-04", cadence: "weekly" });
    expect(weekly.rows.map(row => row.dueOn)).toEqual(["2027-01-04", "2027-01-11"]);
    const fortnightly = buildInstalmentSchedule({ balance: 20000, instalments: 2, firstDueOn: "2027-01-04", cadence: "fortnightly" });
    expect(fortnightly.rows.map(row => row.dueOn)).toEqual(["2027-01-04", "2027-01-18"]);
  });

  it("applies a sibling discount before splitting and labels it on every promise", () => {
    const schedule = buildInstalmentSchedule({ balance: 90000, instalments: 3, firstDueOn: "2027-01-15", cadence: "monthly", siblingDiscountPercent: 10 });
    expect(schedule.discountAmount).toBe(9000);
    expect(schedule.payable).toBe(81000);
    expect(schedule.rows.map(row => row.amount)).toEqual([27000, 27000, 27000]);
    expect(schedule.rows.every(row => row.note.includes("sibling discount 10%"))).toBe(true);
  });

  it("rejects unsafe plans in plain words", () => {
    expect(() => buildInstalmentSchedule({ balance: 0, instalments: 3, firstDueOn: "2027-01-15", cadence: "monthly" })).toThrow(/outstanding balance/);
    expect(() => buildInstalmentSchedule({ balance: 90000, instalments: 1, firstDueOn: "2027-01-15", cadence: "monthly" })).toThrow(/2 and 12/);
    expect(() => buildInstalmentSchedule({ balance: 90000, instalments: 13, firstDueOn: "2027-01-15", cadence: "monthly" })).toThrow(/2 and 12/);
    expect(() => buildInstalmentSchedule({ balance: 90000, instalments: 3, firstDueOn: "2027-02-30", cadence: "monthly" })).toThrow(/calendar date/);
    expect(() => buildInstalmentSchedule({ balance: 90000, instalments: 3, firstDueOn: "2027-01-15", cadence: "monthly", siblingDiscountPercent: 60 })).toThrow(/0 and 50/);
  });
});

describe("sibling discount preview", () => {
  it("charges the highest fee in full and discounts the other children", () => {
    const preview = siblingDiscountPreview([60000, 90000, 45000], 10);
    expect(preview.familyBalance).toBe(195000);
    expect(preview.familyDiscount).toBe(10500);
    expect(preview.familyPayable).toBe(184500);
    expect(preview.children[0]).toEqual({ balance: 90000, discount: 0, payable: 90000, discounted: false });
    expect(preview.children[1].discount).toBe(6000);
    expect(preview.children[2].discount).toBe(4500);
  });
});

describe("open instalment plans and manual reminders", () => {
  const promises = [
    { id: 1, caseId: 70, promisedAmount: "30000", promisedOn: "2026-12-20", status: "open", note: "Instalment plan 1/3 · monthly" },
    { id: 2, caseId: 70, promisedAmount: "30000", promisedOn: "2027-01-20", status: "open", note: "Instalment plan 2/3 · monthly" },
    { id: 3, caseId: 70, promisedAmount: "30000", promisedOn: "2027-02-20", status: "open", note: "Instalment plan 3/3 · monthly" },
    { id: 4, caseId: 71, promisedAmount: "10000", promisedOn: "2027-01-02", status: "open", note: "Instalment plan 1/2 · weekly" },
    { id: 5, caseId: 71, promisedAmount: "10000", promisedOn: "2027-01-09", status: "open", note: "Instalment plan 2/2 · weekly" },
    { id: 6, caseId: 72, promisedAmount: "5000", promisedOn: "2026-12-01", status: "open", note: "Single promise, not a plan" },
    { id: 7, caseId: 73, promisedAmount: "5000", promisedOn: "2026-12-01", status: "kept", note: "Instalment plan 1/2 · monthly" },
  ];

  it("groups open instalment promises per case, worst next due first", () => {
    const result = instalmentPlans(promises, "2026-12-30");
    expect(result.summary).toEqual({ planCount: 2, totalPlanned: 110000, overduePlans: 1, remindersDue: 2 });
    expect(result.plans[0].caseId).toBe(70);
    expect(result.plans[0].overdueCount).toBe(1);
    expect(result.plans[0].overdueAmount).toBe(30000);
    expect(result.plans[0].next?.state).toBe("overdue");
    expect(result.plans[1].next?.daysUntilDue).toBe(3);
    expect(result.plans[1].reminderDue).toBe(true);
  });

  it("writes a plain manual reminder with amount, date and instalment number", () => {
    const text = instalmentReminderText({ guardianName: "Mrs One", pupilName: "Ada One", amount: 30000, dueOn: "2027-01-15", index: 2, total: 3 });
    expect(text).toContain("Mrs One");
    expect(text).toContain("Instalment 2 of 3 for Ada One");
    expect(text).toContain("2027-01-15");
    expect(text).not.toContain("—");
    expect(text).not.toContain("–");
  });
});

describe("instalment plan wiring", () => {
  it("server rebuilds the schedule, blocks duplicate open plans and stays finance gated", () => {
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    const workbench = readFileSync(new URL("../client/src/components/CashAssuranceWorkbench.tsx", import.meta.url), "utf8");
    const catalog = readFileSync(new URL("../client/src/lib/featureCatalog.ts", import.meta.url), "utf8");

    expect(core).toContain("export async function recordInstalmentPlan");
    expect(core).toContain("already has an open instalment plan");
    expect(core).toContain("buildInstalmentSchedule({");
    expect(router).toContain('recordInstalmentPlan: managementProcedure("finance.write")');
    expect(workbench).toContain('id="feature-instalment-plans"');
    expect(catalog).toContain('id: "instalment-plans"');
    expect(catalog).toContain('anchor: "feature-instalment-plans"');
  });
});
