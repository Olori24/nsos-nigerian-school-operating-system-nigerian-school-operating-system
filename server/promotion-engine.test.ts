import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  parentVisiblePromotion,
  promotionApprovalGate,
  promotionFinalDecision,
  promotionRecommendation,
} from "../shared/promotionCore";
import { buildParentPortalValue } from "../shared/parentPortalCore";

const base = {
  subjects: [
    { subject: "English Language", average: 72 },
    { subject: "Mathematics", average: 68 },
  ],
  attendanceRate: 92,
  unpublishedTerms: [],
  missingScores: 0,
  termsWithNoAssessments: [],
};

describe("promotion engine", () => {
  it("promotes when cumulative, core subjects and attendance pass", () => {
    const result = promotionRecommendation({ ...base, cumulativeAverage: 70 });
    expect(result.state).toBe("promote");
    expect(promotionFinalDecision({ recommendation: result.state })).toBe("promote");
  });

  it("reviews near the line, one core failure, or low attendance", () => {
    expect(promotionRecommendation({ ...base, cumulativeAverage: 48 }).state).toBe("review");
    expect(promotionRecommendation({
      ...base,
      cumulativeAverage: 70,
      subjects: [
        { subject: "English Language", average: 44 },
        { subject: "Mathematics", average: 68 },
      ],
    }).state).toBe("review");
    expect(promotionRecommendation({ ...base, cumulativeAverage: 70, attendanceRate: 60 }).state).toBe("review");
    expect(promotionFinalDecision({ recommendation: "review" })).toBeNull();
    expect(promotionFinalDecision({ recommendation: "review", decision: "promote" })).toBe("promote");
  });

  it("repeats below the review line or with two core failures", () => {
    expect(promotionRecommendation({ ...base, cumulativeAverage: 40 }).state).toBe("repeat");
    expect(promotionRecommendation({
      ...base,
      cumulativeAverage: 70,
      subjects: [
        { subject: "English Language", average: 40 },
        { subject: "Mathematics", average: 42 },
      ],
    }).state).toBe("repeat");
  });

  it("blocks unpublished terms and missing scores, never counting missing as zero", () => {
    const unpublished = promotionRecommendation({
      ...base,
      cumulativeAverage: 90,
      unpublishedTerms: ["Third Term"],
    });
    expect(unpublished.state).toBe("blocked");
    expect(unpublished.reasons.join(" ")).toContain("not published");

    const missing = promotionRecommendation({ ...base, cumulativeAverage: 90, missingScores: 2 });
    expect(missing.state).toBe("blocked");
    expect(missing.reasons.join(" ")).toContain("never counted as zero");
    expect(promotionFinalDecision({ recommendation: "blocked", decision: "promote" })).toBeNull();
  });

  it("approval gate needs every pupil decided and no blocked pupil", () => {
    expect(promotionApprovalGate([
      { recommendation: "promote", finalDecision: "promote" },
      { recommendation: "review", finalDecision: null },
    ]).ready).toBe(false);
    expect(promotionApprovalGate([
      { recommendation: "promote", finalDecision: "promote" },
      { recommendation: "blocked", finalDecision: null },
    ]).ready).toBe(false);
    expect(promotionApprovalGate([
      { recommendation: "promote", finalDecision: "promote" },
      { recommendation: "review", finalDecision: "repeat" },
    ]).ready).toBe(true);
  });

  it("parents see approved outcomes only, never draft recommendations", () => {
    expect(parentVisiblePromotion({ status: "draft" })).toBeNull();
    expect(parentVisiblePromotion({ status: "approved" })).toEqual({ status: "approved" });

    const value = buildParentPortalValue({
      students: [{ id: 7, firstName: "Ada", lastName: "Okafor", admissionNo: "ADM7" }],
      enrolments: [{ id: 1, studentId: 7, classId: 2, status: "active" }],
      classes: [{ id: 2, name: "JSS 1" }],
      promotions: [
        { studentId: 7, status: "draft", finalDecision: "repeat", targetClassName: "JSS 1" },
        { studentId: 7, status: "approved", finalDecision: "promote", targetClassName: "JSS 2", nextSessionName: "2027/2028", approvedAt: "2026-12-29" },
      ],
    }, new Date("2026-12-29T10:00:00Z"));
    expect(value.children[0].promotionOutcome?.targetClassName).toBe("JSS 2");
    expect(value.children[0].summaryText).toContain("promoted to JSS 2");
  });

  it("server approval is owner or admin gated, audited and school scoped", () => {
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    expect(router).toContain("approvePromotions: schoolAdminProcedure");
    expect(router).toContain("reversePromotions: schoolAdminProcedure");
    expect(core).toContain('eventType: "promotions_approved"');
    expect(core).toContain('eventType: "promotion_decision_saved"');
    expect(core).toContain("eq(academicSessions.schoolId, input.schoolId)");
    expect(core).toContain("eq(classes.schoolId, input.schoolId)");
    expect(core).toContain("Destination class must exist and be active in this school.");
    expect(core).toContain("No pupil has moved yet");
  });
});
