import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  graduationApprovalGate,
  graduationCertificateReference,
  graduationFinalDecision,
  graduationRecommendation,
  parentVisibleGraduation,
} from "../shared/graduationCore";
import { buildParentPortalValue } from "../shared/parentPortalCore";

const base = {
  subjects: [
    { subject: "English Language", average: 74 },
    { subject: "Mathematics", average: 69 },
  ],
  attendanceRate: 94,
  unpublishedTerms: [],
  missingScores: 0,
  termsWithNoAssessments: [],
  feeOutstanding: 0,
};

describe("graduation engine", () => {
  it("graduates when cumulative, core subjects, attendance and clearance pass", () => {
    const result = graduationRecommendation({ ...base, cumulativeAverage: 72 });
    expect(result.state).toBe("graduate");
    expect(result.certificateReady).toBe(true);
    expect(graduationFinalDecision({ recommendation: result.state })).toBe("graduate");
  });

  it("withholds certificate for fee outstanding without blocking academic graduation", () => {
    const result = graduationRecommendation({ ...base, cumulativeAverage: 72, feeOutstanding: 45000 });
    expect(result.state).toBe("graduate");
    expect(result.certificateReady).toBe(false);
    expect(result.clearanceNote).toContain("certificate stays withheld");
  });

  it("reviews near the line, one core failure, or low attendance", () => {
    expect(graduationRecommendation({ ...base, cumulativeAverage: 48 }).state).toBe("review");
    expect(graduationRecommendation({
      ...base,
      cumulativeAverage: 72,
      subjects: [
        { subject: "English Language", average: 44 },
        { subject: "Mathematics", average: 69 },
      ],
    }).state).toBe("review");
    expect(graduationRecommendation({ ...base, cumulativeAverage: 72, attendanceRate: 60 }).state).toBe("review");
    expect(graduationFinalDecision({ recommendation: "review" })).toBeNull();
  });

  it("repeats below the review line or with two core failures", () => {
    expect(graduationRecommendation({ ...base, cumulativeAverage: 40 }).state).toBe("repeat");
    expect(graduationRecommendation({
      ...base,
      cumulativeAverage: 72,
      subjects: [
        { subject: "English Language", average: 40 },
        { subject: "Mathematics", average: 42 },
      ],
    }).state).toBe("repeat");
  });

  it("blocks unpublished terms and missing scores, never counting missing as zero", () => {
    const unpublished = graduationRecommendation({ ...base, cumulativeAverage: 90, unpublishedTerms: ["Third Term"] });
    expect(unpublished.state).toBe("blocked");
    const missing = graduationRecommendation({ ...base, cumulativeAverage: 90, missingScores: 3 });
    expect(missing.state).toBe("blocked");
    expect(missing.reasons.join(" ")).toContain("never counted as zero");
    expect(graduationFinalDecision({ recommendation: "blocked", decision: "graduate" })).toBeNull();
  });

  it("approval gate needs decisions, no blocked pupils, and next session for repeat pupils", () => {
    expect(graduationApprovalGate([
      { recommendation: "graduate", finalDecision: "graduate" },
      { recommendation: "review", finalDecision: null },
    ], true).ready).toBe(false);
    expect(graduationApprovalGate([
      { recommendation: "graduate", finalDecision: "graduate" },
      { recommendation: "repeat", finalDecision: "repeat" },
    ], false).ready).toBe(false);
    expect(graduationApprovalGate([
      { recommendation: "graduate", finalDecision: "graduate" },
      { recommendation: "repeat", finalDecision: "repeat" },
    ], true).ready).toBe(true);
    expect(graduationApprovalGate([
      { recommendation: "graduate", finalDecision: "graduate" },
    ], false).ready).toBe(true);
  });

  it("certificate reference is stable and readable", () => {
    expect(graduationCertificateReference({
      sessionName: "2026/2027",
      className: "SS 3",
      admissionNo: "ADM/001",
    })).toBe("GRAD-2026-2027-SS-3-ADM-001");
  });

  it("parents see approved graduation outcomes only, never draft recommendations", () => {
    expect(parentVisibleGraduation({ status: "draft" })).toBeNull();
    expect(parentVisibleGraduation({ status: "approved" })).toEqual({ status: "approved" });

    const value = buildParentPortalValue({
      students: [{ id: 9, firstName: "Tunde", lastName: "Bello", admissionNo: "ADM9" }],
      enrolments: [{ id: 1, studentId: 9, classId: 5, status: "active" }],
      classes: [{ id: 5, name: "SS 3" }],
      graduations: [
        { studentId: 9, status: "draft", finalDecision: "repeat", className: "SS 3" },
        { studentId: 9, status: "approved", finalDecision: "graduate", className: "SS 3", graduationYear: 2027, certificateReady: true, certificateReference: "GRAD-2026-2027-SS-3-ADM9", approvedAt: "2027-07-20" },
      ],
    }, new Date("2027-07-21T10:00:00Z"));
    expect(value.children[0].graduationOutcome?.certificateReference).toContain("GRAD-");
    expect(value.children[0].summaryText).toContain("graduated from SS 3");
  });

  it("server approval is owner or admin gated, audited and school scoped", () => {
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    expect(router).toContain("approveGraduations: schoolAdminProcedure");
    expect(router).toContain("reverseGraduations: schoolAdminProcedure");
    expect(core).toContain('eventType: "graduations_approved"');
    expect(core).toContain('eventType: "graduation_decision_saved"');
    expect(core).toContain("Final year class not found in this school.");
    expect(core).toContain('status: "graduated"');
    expect(core).toContain("No pupil has graduated yet");
    expect(core).toContain('opsList(input.schoolId, "graduation")');
  });
});
