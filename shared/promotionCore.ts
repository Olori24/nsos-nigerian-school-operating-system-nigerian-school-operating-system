// Promotion recommendation rules. Callers must scope every record to one
// school, session and class before using these helpers.

export type PromotionState = "promote" | "review" | "repeat" | "blocked";
export type PromotionDecision = "promote" | "repeat";

export type PromotionRules = {
  promoteAt: number;
  reviewAt: number;
  corePassAt: number;
  attendanceAt: number;
  coreSubjects: string[];
};

export const DEFAULT_PROMOTION_RULES: PromotionRules = {
  promoteAt: 50,
  reviewAt: 45,
  corePassAt: 50,
  attendanceAt: 75,
  coreSubjects: ["English", "Mathematics"],
};

export type PromotionSubject = {
  subject: string;
  average: number | null;
};

export type PromotionInput = {
  cumulativeAverage: number | null;
  subjects: PromotionSubject[];
  attendanceRate: number | null;
  unpublishedTerms: string[];
  missingScores: number;
  termsWithNoAssessments: string[];
  rules?: Partial<PromotionRules>;
};

export type PromotionRecommendation = {
  state: PromotionState;
  label: string;
  reasons: string[];
  coreFailures: { subject: string; average: number }[];
  coreMissing: string[];
  rules: PromotionRules;
};

const round2 = (value: number) => Number(value.toFixed(2));

export function normalisePromotionRules(input?: Partial<PromotionRules> | null): PromotionRules {
  const rules: PromotionRules = {
    promoteAt: Number(input?.promoteAt ?? DEFAULT_PROMOTION_RULES.promoteAt),
    reviewAt: Number(input?.reviewAt ?? DEFAULT_PROMOTION_RULES.reviewAt),
    corePassAt: Number(input?.corePassAt ?? DEFAULT_PROMOTION_RULES.corePassAt),
    attendanceAt: Number(input?.attendanceAt ?? DEFAULT_PROMOTION_RULES.attendanceAt),
    coreSubjects: Array.from(new Set((input?.coreSubjects ?? DEFAULT_PROMOTION_RULES.coreSubjects)
      .map(item => String(item).trim())
      .filter(Boolean)
      .slice(0, 12))),
  };
  for (const [name, value] of Object.entries({
    promoteAt: rules.promoteAt,
    reviewAt: rules.reviewAt,
    corePassAt: rules.corePassAt,
    attendanceAt: rules.attendanceAt,
  })) {
    if (!Number.isFinite(value) || value < 0 || value > 100) {
      throw new Error(`${name} must be between 0 and 100.`);
    }
  }
  if (rules.reviewAt > rules.promoteAt) {
    throw new Error("The review line cannot be above the promotion line.");
  }
  if (!rules.coreSubjects.length) rules.coreSubjects = [...DEFAULT_PROMOTION_RULES.coreSubjects];
  return rules;
}

function subjectMatches(subject: string, core: string) {
  const left = subject.trim().toLowerCase();
  const right = core.trim().toLowerCase();
  return left === right || left.includes(right) || right.includes(left);
}

export function promotionRecommendation(input: PromotionInput): PromotionRecommendation {
  const rules = normalisePromotionRules(input.rules);
  const reasons: string[] = [];

  if (input.unpublishedTerms.length) {
    reasons.push(`Results are not published for ${input.unpublishedTerms.join(", ")}.`);
  }
  if (input.termsWithNoAssessments.length) {
    reasons.push(`No assessments exist for ${input.termsWithNoAssessments.join(", ")}.`);
  }
  if (input.missingScores > 0) {
    reasons.push(`${input.missingScores} score${input.missingScores === 1 ? " is" : "s are"} missing. Missing scores are never counted as zero.`);
  }
  if (input.cumulativeAverage === null || !Number.isFinite(input.cumulativeAverage)) {
    reasons.push("No cumulative average can be calculated yet.");
  }

  const coreFailures: { subject: string; average: number }[] = [];
  const coreMissing: string[] = [];
  for (const core of rules.coreSubjects) {
    const match = input.subjects.find(subject => subjectMatches(subject.subject, core));
    if (!match || match.average === null || !Number.isFinite(match.average)) {
      coreMissing.push(core);
    } else if (match.average < rules.corePassAt) {
      coreFailures.push({ subject: match.subject, average: round2(match.average) });
    }
  }
  if (coreMissing.length && !reasons.length) {
    reasons.push(`Core subject evidence is missing for ${coreMissing.join(", ")}.`);
  }

  if (reasons.length) {
    return { state: "blocked", label: "Blocked", reasons, coreFailures, coreMissing, rules };
  }

  const average = round2(input.cumulativeAverage!);
  const lowAttendance = input.attendanceRate !== null
    && Number.isFinite(input.attendanceRate)
    && input.attendanceRate < rules.attendanceAt;

  if (average < rules.reviewAt || coreFailures.length >= 2) {
    if (average < rules.reviewAt) reasons.push(`Cumulative average ${average}% is below the ${rules.reviewAt}% review line.`);
    if (coreFailures.length >= 2) {
      reasons.push(`${coreFailures.length} core subjects are below ${rules.corePassAt}%: ${coreFailures.map(item => `${item.subject} ${item.average}%`).join(", ")}.`);
    }
    return { state: "repeat", label: "Repeat", reasons, coreFailures, coreMissing, rules };
  }

  if (average < rules.promoteAt || coreFailures.length === 1 || lowAttendance) {
    if (average < rules.promoteAt) reasons.push(`Cumulative average ${average}% is near the ${rules.promoteAt}% promotion line.`);
    if (coreFailures.length === 1) reasons.push(`${coreFailures[0].subject} is ${coreFailures[0].average}%, below the ${rules.corePassAt}% core pass mark.`);
    if (lowAttendance) reasons.push(`Attendance is ${round2(input.attendanceRate!)}%, below the ${rules.attendanceAt}% review line.`);
    return { state: "review", label: "Review", reasons, coreFailures, coreMissing, rules };
  }

  reasons.push(`Cumulative average ${average}% meets the ${rules.promoteAt}% promotion line and core subjects passed.`);
  if (input.attendanceRate === null) reasons.push("No attendance records were found, so attendance did not change this recommendation.");
  return { state: "promote", label: "Promote", reasons, coreFailures, coreMissing, rules };
}

export function promotionFinalDecision(input: {
  recommendation: PromotionState;
  decision?: PromotionDecision | null;
}) {
  if (input.recommendation === "blocked") return null;
  if (input.decision) return input.decision;
  if (input.recommendation === "promote" || input.recommendation === "repeat") return input.recommendation;
  return null;
}

export function promotionApprovalGate(rows: {
  recommendation: PromotionState;
  finalDecision: PromotionDecision | null;
}[]) {
  const blocked = rows.filter(row => row.recommendation === "blocked").length;
  const unresolvedReview = rows.filter(row => row.recommendation === "review" && !row.finalDecision).length;
  const ready = rows.length > 0 && blocked === 0 && unresolvedReview === 0
    && rows.every(row => row.finalDecision !== null);
  return {
    ready,
    blocked,
    unresolvedReview,
    decided: rows.filter(row => row.finalDecision !== null).length,
    total: rows.length,
    note: ready
      ? "Every pupil has a final decision. Owner or admin approval can create next session enrolments."
      : blocked
        ? `${blocked} pupil${blocked === 1 ? " is" : "s are"} blocked. Publish every term and enter missing scores first.`
        : unresolvedReview
          ? `${unresolvedReview} review pupil${unresolvedReview === 1 ? " needs" : "s need"} a final decision with a reason.`
          : "No pupils are ready for promotion approval yet.",
  };
}

export function parentVisiblePromotion<T extends { status?: string | null }>(record: T | null | undefined) {
  return record?.status === "approved" ? record : null;
}
