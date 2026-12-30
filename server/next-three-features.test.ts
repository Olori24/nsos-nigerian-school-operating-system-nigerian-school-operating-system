import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { admissionsFunnelCompletion, onboardingChecklist, suggestedNextTerm, termRolloverPlan } from "../shared/nextThreeCore";

const terms = [
  { id: 1, sessionId: 1, name: "First Term", startsOn: "2026-09-14", endsOn: "2026-12-11", isCurrent: true },
];
describe("term rollover", () => {
  it("suggests the next term after the current term ends", () => {
    const suggestion = suggestedNextTerm(terms);
    expect(suggestion?.name).toBe("Next term");
    expect(suggestion?.startsOn).toBe("2026-12-25");
    expect(suggestion?.existing).toBeNull();
  });
  it("numbers numbered terms and carries open balances only", () => {
    const plan = termRolloverPlan({
      terms: [{ ...terms[0], name: "Term 1" }],
      classes: [{ id: 1, status: "active" }],
      invoices: [
        { status: "issued", total: "50000", amountPaid: "20000" },
        { status: "paid", total: "10000", amountPaid: "10000" },
        { status: "void", total: "9000", amountPaid: "0" },
      ],
      publications: [{ status: "published", termId: 1 }],
      timetable: [{ id: 1 }],
    });
    expect(plan.suggestion?.name).toBe("Term 2");
    expect(plan.carryBalance).toBe(30000);
    expect(plan.openInvoices).toBe(1);
    expect(plan.steps.find(step => step.id === "results")?.status).toBe("done");
  });
  it("reuses an existing future term instead of creating a duplicate", () => {
    const suggestion = suggestedNextTerm([...terms, { id: 2, sessionId: 1, name: "Second Term", startsOn: "2027-01-11", endsOn: "2027-04-02", isCurrent: false }]);
    expect(suggestion?.existing?.id).toBe(2);
  });
});

describe("admissions funnel completion", () => {
  const now = new Date("2026-12-30T09:00:00Z");
  const applications = [
    { id: 1, status: "submitted", applyingForClassId: 1, submittedAt: "2026-12-20T09:00:00Z", firstName: "Ada", lastName: "One", applicationNo: "A1" },
    { id: 2, status: "under_review", applyingForClassId: 1, submittedAt: "2026-12-29T09:00:00Z", firstName: "Bola", lastName: "Two", applicationNo: "A2" },
    { id: 3, status: "accepted", applyingForClassId: 1, submittedAt: "2026-12-10T09:00:00Z", firstName: "Chidi", lastName: "Three", applicationNo: "A3" },
    { id: 4, status: "enrolled", applyingForClassId: 1, submittedAt: "2026-12-01T09:00:00Z", firstName: "Dara", lastName: "Four", applicationNo: "A4" },
    { id: 5, status: "declined", applyingForClassId: 1, submittedAt: "2026-12-01T09:00:00Z", firstName: "Efe", lastName: "Five", applicationNo: "A5" },
  ];
  it("counts stages, rates and stale follow ups", () => {
    const funnel = admissionsFunnelCompletion(applications, [{ id: 1, name: "JSS 1", capacity: 2, status: "active" }], now);
    expect(funnel.total).toBe(5);
    expect(funnel.acceptanceRate).toBe(67);
    expect(funnel.enrolmentRate).toBe(50);
    expect(funnel.followUp.map(item => item.id)).toEqual([3, 1]);
  });
  it("puts overflow waiting applicants on the waitlist in application order", () => {
    const funnel = admissionsFunnelCompletion(applications, [{ id: 1, name: "JSS 1", capacity: 2, status: "active" }], now);
    expect(funnel.classRows[0].overCapacity).toBe(2);
    expect(funnel.waitlist.map(item => item.id)).toEqual([1, 2]);
  });
  it("does not invent capacity when none is set", () => {
    const funnel = admissionsFunnelCompletion(applications, [{ id: 1, name: "JSS 1", capacity: null, status: "active" }], now);
    expect(funnel.waitlist).toEqual([]);
    expect(funnel.classRows[0].capacity).toBeNull();
  });
});

describe("onboarding checklist", () => {
  it("derives progress from real records and names the next step", () => {
    const checklist = onboardingChecklist({ sessions: [{}], terms: [{}], classes: [{}], subjects: [{}, {}], students: [], feeStructures: [], staff: [{}], publications: [] });
    expect(checklist.doneCount).toBe(3);
    expect(checklist.percent).toBe(50);
    expect(checklist.next?.id).toBe("pupils");
  });
  it("is complete only when every record exists", () => {
    const checklist = onboardingChecklist({ sessions: [{}], terms: [{}], classes: [{}], students: [{}], feeStructures: [{}], staff: [{}], publications: [{ status: "published" }] });
    expect(checklist.percent).toBe(100);
    expect(checklist.next).toBeNull();
  });
});

describe("wiring", () => {
  it("surfaces all three features in navigation, catalog and views", () => {
    const home = readFileSync("client/src/pages/Home.tsx", "utf8");
    const catalog = readFileSync("client/src/lib/featureCatalog.ts", "utf8");
    for (const anchor of ["feature-term-rollover", "feature-admissions-funnel", "feature-onboarding-checklist"]) {
      expect(home).toContain(anchor);
      expect(catalog).toContain(anchor);
    }
    expect(home).toContain("TermRolloverWizard");
    expect(home).toContain("AdmissionsFunnelCompletion");
    expect(home).toContain("OnboardingChecklist");
  });
});
