import {
  normalisePromotionRules,
  promotionRecommendation,
  type PromotionRules,
} from "./promotionCore";

// Graduation recommendation rules for a final year class. Callers must scope
// every record to one school, session and class before using these helpers.

export type GraduationState = "graduate" | "review" | "repeat" | "blocked";
export type GraduationDecision = "graduate" | "repeat";
export type GraduationRules = PromotionRules;

export const DEFAULT_GRADUATION_RULES: GraduationRules = {
  promoteAt: 50,
  reviewAt: 45,
  corePassAt: 50,
  attendanceAt: 75,
  coreSubjects: ["English", "Mathematics"],
};

export type GraduationInput = {
  cumulativeAverage: number | null;
  subjects: { subject: string; average: number | null }[];
  attendanceRate: number | null;
  unpublishedTerms: string[];
  missingScores: number;
  termsWithNoAssessments: string[];
  feeOutstanding: number;
  rules?: Partial<GraduationRules>;
};

export type GraduationRecommendation = {
  state: GraduationState;
  label: string;
  reasons: string[];
  coreFailures: { subject: string; average: number }[];
  coreMissing: string[];
  certificateReady: boolean;
  clearanceNote: string;
  rules: GraduationRules;
};

export function normaliseGraduationRules(input?: Partial<GraduationRules> | null) {
  return normalisePromotionRules(input ?? DEFAULT_GRADUATION_RULES);
}

export function graduationRecommendation(input: GraduationInput): GraduationRecommendation {
  const base = promotionRecommendation(input);
  const state: GraduationState = base.state === "promote" ? "graduate" : base.state;
  const label = state === "graduate" ? "Graduate" : base.label;
  const reasons = base.reasons.map(reason => reason
    .replace("promotion line", "graduation line")
    .replace("meets the", "meets the"));
  const feeOutstanding = Math.max(0, Number(input.feeOutstanding) || 0);
  const certificateReady = state === "graduate" && feeOutstanding <= 0;
  const clearanceNote = feeOutstanding > 0
    ? `Fee clearance outstanding: NGN ${feeOutstanding.toLocaleString("en-NG")}. Academic graduation can be approved, but the certificate stays withheld until clearance or a recorded waiver.`
    : "Fee clearance is clear on issued invoices.";
  if (state === "graduate" && feeOutstanding > 0) reasons.push(clearanceNote);
  return {
    state,
    label,
    reasons,
    coreFailures: base.coreFailures,
    coreMissing: base.coreMissing,
    certificateReady,
    clearanceNote,
    rules: base.rules,
  };
}

export function graduationFinalDecision(input: {
  recommendation: GraduationState;
  decision?: GraduationDecision | null;
}) {
  if (input.recommendation === "blocked") return null;
  if (input.decision) return input.decision;
  if (input.recommendation === "graduate" || input.recommendation === "repeat") return input.recommendation;
  return null;
}

export function graduationApprovalGate(rows: {
  recommendation: GraduationState;
  finalDecision: GraduationDecision | null;
}[], hasNextSession: boolean) {
  const blocked = rows.filter(row => row.recommendation === "blocked").length;
  const unresolvedReview = rows.filter(row => row.recommendation === "review" && !row.finalDecision).length;
  const repeating = rows.filter(row => row.finalDecision === "repeat").length;
  const needsNextSession = repeating > 0 && !hasNextSession;
  const ready = rows.length > 0 && blocked === 0 && unresolvedReview === 0 && !needsNextSession
    && rows.every(row => row.finalDecision !== null);
  return {
    ready,
    blocked,
    unresolvedReview,
    repeating,
    graduating: rows.filter(row => row.finalDecision === "graduate").length,
    decided: rows.filter(row => row.finalDecision !== null).length,
    total: rows.length,
    note: ready
      ? "Every final year pupil has a final decision. Owner or admin approval can graduate pupils and enrol repeat pupils."
      : blocked
        ? `${blocked} pupil${blocked === 1 ? " is" : "s are"} blocked. Publish every term and enter missing scores first.`
        : unresolvedReview
          ? `${unresolvedReview} review pupil${unresolvedReview === 1 ? " needs" : "s need"} a final decision with a reason.`
          : needsNextSession
            ? "Choose a next session so repeat pupils can be enrolled in the final year class again."
            : "No pupils are ready for graduation approval yet.",
  };
}

export function graduationCertificateReference(input: {
  sessionName: string;
  className: string;
  admissionNo: string;
}) {
  const clean = (value: string) => value.toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24);
  return `GRAD-${clean(input.sessionName)}-${clean(input.className)}-${clean(input.admissionNo)}`;
}

export function parentVisibleGraduation<T extends { status?: string | null }>(record: T | null | undefined) {
  return record?.status === "approved" ? record : null;
}
