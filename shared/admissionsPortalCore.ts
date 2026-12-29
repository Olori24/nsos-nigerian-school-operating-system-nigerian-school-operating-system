export type AdmissionStatus =
  | "submitted"
  | "under_review"
  | "accepted"
  | "declined"
  | "enrolled";

export type AdmissionApplicationLike = {
  id: number;
  applicationNo: string;
  firstName: string;
  lastName: string;
  guardianPhone: string;
  applyingForClassId?: number | null;
  status: AdmissionStatus;
  submittedAt: Date | string;
  decidedAt?: Date | string | null;
};

export const ACTIVE_ADMISSION_STATUSES: AdmissionStatus[] = [
  "submitted",
  "under_review",
  "accepted",
];

/** Normalise a Nigerian phone number to +234 form for matching. */
export function normalizeGuardianPhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("234") && digits.length === 13) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11)
    return `+234${digits.slice(1)}`;
  if (digits.length === 10 && /^[789]/.test(digits)) return `+234${digits}`;
  return digits ? `+${digits}` : "";
}

export function normalizeApplicantName(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * An active duplicate is the same child, from the same guardian phone, still
 * in the pipeline. Declined and enrolled applications never block a fresh one.
 */
export function findActiveDuplicate<T extends AdmissionApplicationLike>(
  applications: T[],
  candidate: { firstName: string; lastName: string; guardianPhone: string }
): T | undefined {
  const phone = normalizeGuardianPhone(candidate.guardianPhone);
  const first = normalizeApplicantName(candidate.firstName);
  const last = normalizeApplicantName(candidate.lastName);
  if (!phone || !first || !last) return undefined;
  return applications.find(
    app =>
      ACTIVE_ADMISSION_STATUSES.includes(app.status) &&
      normalizeGuardianPhone(app.guardianPhone) === phone &&
      normalizeApplicantName(app.firstName) === first &&
      normalizeApplicantName(app.lastName) === last
  );
}

/** Parents may type the full reference, the NSOS-APP form, or just the number. */
export function parseApplicationReference(value: string): {
  applicationNo?: string;
  applicationId?: number;
} {
  const cleaned = value.trim().toUpperCase().replace(/\s+/g, "");
  const legacy = cleaned.match(/^NSOS-APP-(\d+)$/);
  if (legacy) return { applicationId: Number(legacy[1]) };
  if (/^\d+$/.test(cleaned)) return { applicationId: Number(cleaned) };
  if (/^[A-Z0-9-]{4,64}$/.test(cleaned))
    return { applicationNo: cleaned };
  return {};
}

export function parentStatusView(status: AdmissionStatus): {
  label: string;
  nextStep: string;
  step: number;
} {
  switch (status) {
    case "submitted":
      return {
        label: "Application received",
        nextStep:
          "The school has your application. Keep your reference safe and watch this page for the review update.",
        step: 1,
      };
    case "under_review":
      return {
        label: "Under review",
        nextStep:
          "The admissions team is reviewing the application and documents. The school may call the guardian phone number provided.",
        step: 2,
      };
    case "accepted":
      return {
        label: "Accepted",
        nextStep:
          "Congratulations. The school will contact the guardian to complete enrolment, confirm the class and share resumption details.",
        step: 3,
      };
    case "declined":
      return {
        label: "Decision made",
        nextStep:
          "The school could not offer a place from this application. Please contact the school office for guidance.",
        step: 3,
      };
    case "enrolled":
      return {
        label: "Enrolled",
        nextStep:
          "Enrolment is complete. The pupil record is created and the school will share class and resumption details.",
        step: 4,
      };
  }
}

export type AdmissionsPipeline = {
  total: number;
  counts: Record<AdmissionStatus, number>;
  awaitingDecision: number;
  acceptedAwaitingEnrolment: number;
  conversionPercent: number;
  stale: Array<{
    id: number;
    applicationNo: string;
    applicant: string;
    status: AdmissionStatus;
    daysWaiting: number;
  }>;
  classDemand: Array<{ classId: number | null; applications: number }>;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function admissionsPipeline(
  applications: AdmissionApplicationLike[],
  now: Date = new Date(),
  staleAfterDays = 7
): AdmissionsPipeline {
  const counts: Record<AdmissionStatus, number> = {
    submitted: 0,
    under_review: 0,
    accepted: 0,
    declined: 0,
    enrolled: 0,
  };
  const demand = new Map<number | null, number>();
  const stale: AdmissionsPipeline["stale"] = [];
  for (const app of applications) {
    counts[app.status] += 1;
    const classKey = app.applyingForClassId ?? null;
    demand.set(classKey, (demand.get(classKey) ?? 0) + 1);
    if (app.status === "submitted" || app.status === "under_review") {
      const submitted = new Date(app.submittedAt).getTime();
      const daysWaiting = Math.floor((now.getTime() - submitted) / DAY_MS);
      if (daysWaiting >= staleAfterDays) {
        stale.push({
          id: app.id,
          applicationNo: app.applicationNo,
          applicant: `${app.firstName} ${app.lastName}`,
          status: app.status,
          daysWaiting,
        });
      }
    }
  }
  stale.sort((a, b) => b.daysWaiting - a.daysWaiting);
  const decided = counts.accepted + counts.declined + counts.enrolled;
  return {
    total: applications.length,
    counts,
    awaitingDecision: counts.submitted + counts.under_review,
    acceptedAwaitingEnrolment: counts.accepted,
    conversionPercent: decided
      ? Math.round(((counts.accepted + counts.enrolled) / decided) * 100)
      : 0,
    stale,
    classDemand: Array.from(demand.entries())
      .map(([classId, count]) => ({ classId, applications: count }))
      .sort((a, b) => b.applications - a.applications),
  };
}

export function applicationsCsv(
  applications: AdmissionApplicationLike[],
  classNameById: Map<number, string>
): string {
  const escape = (value: string) =>
    /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  const rows = [
    ["Reference", "Applicant", "Guardian phone", "Applying for", "Status", "Submitted"],
    ...applications.map(app => [
      app.applicationNo,
      `${app.firstName} ${app.lastName}`,
      normalizeGuardianPhone(app.guardianPhone),
      app.applyingForClassId
        ? (classNameById.get(app.applyingForClassId) ?? "Class on file")
        : "Not chosen",
      parentStatusView(app.status).label,
      new Date(app.submittedAt).toISOString().slice(0, 10),
    ]),
  ];
  return rows.map(row => row.map(escape).join(",")).join("\n");
}
