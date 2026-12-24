import { describe, expect, it } from "vitest";
import { allocateFamilyPayment, absenceQueue, attendanceSummary, classPositions, escapeHtml, morningIntelligence, parentQueueEligibility, pickupDecision, reconcileTransfers, validateBulkScores, weightedSubjectResults } from "../shared/competitorCore";

describe("competitor core", () => {
  it("weights results and excludes wrong class", () => {
    const r = weightedSubjectResults({ classId: 1, studentId: 9, assessments: [
      { id: 1, classId: 1, subjectId: 5, title: "CA", maximumScore: 40, weight: 40 },
      { id: 2, classId: 1, subjectId: 5, title: "Exam", maximumScore: 60, weight: 60 },
      { id: 3, classId: 2, subjectId: 5, title: "Other class", maximumScore: 100, weight: 100 },
    ], scores: [{ assessmentId: 1, studentId: 9, score: 20 }, { assessmentId: 2, studentId: 9, score: 60 }, { assessmentId: 3, studentId: 9, score: 0 }] });
    expect(r.subjects[0].total).toBe(80); expect(r.average).toBe(80);
  });
  it("positions ties and bulk validation IDOR enrolment", () => {
    expect([...classPositions([{ studentId: 1, average: 90 }, { studentId: 2, average: 80 }, { studentId: 3, average: 80 }, { studentId: 4, average: 70 }]).values()]).toEqual([1, 2, 2, 4]);
    expect(validateBulkScores({ maximumScore: 100, enrolledStudentIds: [1], rows: [{ studentId: 2, score: 50 }] }).ok).toBe(false);
  });
  it("attendance summary and absence queue", () => {
    const rows = [{ studentId: 1, status: "absent" as const, date: "2026-12-24" }, { studentId: 1, status: "absent" as const, date: "2026-12-23" }, { studentId: 1, status: "late" as const, date: "2026-12-22" }];
    expect(attendanceSummary(rows).get(1)?.presentRate).toBe(33.33);
    expect(absenceQueue(rows, "2026-12-24")[0].action).toBe("manual_parent_contact");
  });
  it("sibling allocation part pay oldest first, overpay exception", () => {
    const inv = [{ id: 2, studentId: 2, total: 100, amountPaid: 0, dueDate: "2026-02-01", status: "issued" }, { id: 1, studentId: 1, total: 100, amountPaid: 50, dueDate: "2026-01-01", status: "partial" }];
    const r = allocateFamilyPayment(inv, 80);
    expect(r.allocations.map(a => [a.invoiceId, a.amount])).toEqual([[1, 50], [2, 30]]);
    expect(allocateFamilyPayment(inv, 999).exception).toBe("overpayment_or_unmatched");
  });
  it("reconciliation exceptions duplicate ambiguous mismatch", () => {
    const r = reconcileTransfers({ transfers: [{ reference: " inv-1 ", amount: 100 }, { reference: "INV-1", amount: 100 }, { reference: "X", amount: 5 }, { reference: "Y", amount: 5 }], expected: [{ reference: "INV-1", invoiceId: 1, amount: 100 }, { reference: "Y", invoiceId: 2, amount: 6 }] });
    expect(r.matched).toHaveLength(1); expect(r.exceptions).toHaveLength(3);
  });
  it("pickup, parent consent, morning, escape", () => {
    expect(pickupDecision({ studentId: 1, approved: [{ studentId: 1, personName: "Aunt", codeHash: "h", active: true }], presentedCodeHash: "h" }).release).toBe(true);
    expect(pickupDecision({ studentId: 1, approved: [], presentedCodeHash: "x" }).release).toBe(false);
    expect(parentQueueEligibility({ guardianVerified: true, consentTransactional: true, consentMarketing: false, kind: "marketing", optedOut: false }).queue).toBe(false);
    expect(morningIntelligence({ collectionRate: 50, arrearsOver30: 10, absentToday: 1, repeatAbsence: 1, pickupExceptions: 0, parentQueueOpen: 0, admissionsAwaitingReview: 0 }).length).toBeGreaterThan(2);
    expect(escapeHtml("<script>")).toBe("&lt;script&gt;");
  });
});
