// Report card print rules: pure, tenant-agnostic.
// Callers must scope every pupil, score and branding row to one school first.

export type GradeBand = { label: string; minPercentage: number; maxPercentage: number; remark?: string | null };
export type ReportEntry = {
  title?: string; assessment?: string; type?: string | null;
  score?: number | null; maximumScore: number; weight?: number; percentage?: number | null; comment?: string | null;
};
export type ReportSubject = { subjectId?: number; subject: string; total: number | null; entries?: ReportEntry[] };

const round2 = (n: number) => Number(n.toFixed(2));

export function gradeForPercentage(percentage: number | null, scales: GradeBand[] = []) {
  if (percentage === null || !Number.isFinite(percentage)) return { grade: "-", remark: "No score recorded" };
  const band = [...scales]
    .filter(s => Number.isFinite(s.minPercentage) && Number.isFinite(s.maxPercentage))
    .sort((a, b) => b.minPercentage - a.minPercentage)
    .find(s => percentage >= s.minPercentage && percentage <= s.maxPercentage);
  if (band) return { grade: band.label, remark: band.remark?.trim() || subjectRemark(percentage) };
  return { grade: "-", remark: subjectRemark(percentage) };
}

export function subjectRemark(percentage: number | null) {
  if (percentage === null) return "No score recorded";
  if (percentage >= 80) return "Excellent";
  if (percentage >= 70) return "Very good";
  if (percentage >= 60) return "Good";
  if (percentage >= 50) return "Fair";
  if (percentage >= 40) return "Needs support";
  return "Urgent support";
}

function weightedPercentage(entries: ReportEntry[]) {
  let weighted = 0;
  let weightTotal = 0;
  for (const entry of entries) {
    const pct = entry.percentage ?? (entry.score !== null && entry.score !== undefined && entry.maximumScore > 0
      ? (entry.score / entry.maximumScore) * 100
      : null);
    if (pct === null || !Number.isFinite(pct)) continue;
    const weight = entry.weight && entry.weight > 0 ? entry.weight : 1;
    weighted += pct * weight;
    weightTotal += weight;
  }
  return weightTotal ? round2(weighted / weightTotal) : null;
}

/** Split a subject into continuous assessment and exam, keeping the weighted total from the results engine. */
export function reportSubjectRow(subject: ReportSubject, scales: GradeBand[] = [], subjectPosition: number | null = null) {
  const entries = subject.entries ?? [];
  const examEntries = entries.filter(e => String(e.type ?? "").toLowerCase() === "exam");
  const caEntries = entries.filter(e => String(e.type ?? "").toLowerCase() !== "exam");
  const total = subject.total === null ? weightedPercentage(entries) : round2(subject.total);
  const { grade, remark } = gradeForPercentage(total, scales);
  const missing = entries.filter(e => e.score === null || e.score === undefined).length;
  return {
    subject: subject.subject,
    ca: weightedPercentage(caEntries),
    exam: weightedPercentage(examEntries),
    total,
    grade,
    remark,
    position: subjectPosition,
    missing,
    entries: entries.map(e => ({
      title: e.title ?? e.assessment ?? "Assessment",
      type: e.type ?? null,
      score: e.score ?? null,
      maximumScore: e.maximumScore,
      percentage: e.percentage ?? (e.score !== null && e.score !== undefined && e.maximumScore > 0 ? round2((e.score / e.maximumScore) * 100) : null),
      comment: e.comment ?? null,
    })),
  };
}

export function ordinal(value: number | null | undefined) {
  if (!value || !Number.isFinite(value)) return "-";
  const mod100 = value % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
  return `${value}${value % 10 === 1 ? "st" : value % 10 === 2 ? "nd" : value % 10 === 3 ? "rd" : "th"}`;
}

export type PrintGateInput = {
  publicationStatus?: string | null;
  missingCount?: number;
  subjectCount?: number;
  average?: number | null;
};

/** Official copies only after publication with complete scores. Anything else prints as a clear draft. */
export function reportPrintGate(input: PrintGateInput) {
  const missingCount = Math.max(0, input.missingCount ?? 0);
  const published = input.publicationStatus === "published";
  const blockers: string[] = [];
  if (!published) blockers.push("Results are not published yet, so this copy is a draft.");
  if (missingCount) blockers.push(`${missingCount} score${missingCount === 1 ? " is" : "s are"} still missing.`);
  if (!input.subjectCount) blockers.push("No subjects or assessments exist for this term and class yet.");
  if (input.average === null || input.average === undefined) blockers.push("No average can be calculated yet.");
  return {
    official: published && missingCount === 0 && (input.subjectCount ?? 0) > 0 && input.average !== null && input.average !== undefined,
    published,
    missingCount,
    blockers,
    watermark: published && missingCount === 0 ? null : "DRAFT - NOT OFFICIAL",
  };
}

// cyrb53: small deterministic checksum for printed-copy verification.
// This is tamper evidence against the school record, not a secret signature.
function checksum(text: string, seed = 0) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}

export type VerificationInput = {
  schoolCode?: string | null;
  schoolName: string;
  pupilName: string;
  admissionNo: string;
  className?: string | null;
  termName?: string | null;
  sessionName?: string | null;
  average?: number | null;
  cumulativeAverage?: number | null;
  position?: number | null;
  publicationStatus?: string | null;
};

export function reportVerification(input: VerificationInput) {
  const canonical = [
    input.schoolCode ?? "", input.schoolName, input.pupilName, input.admissionNo,
    input.className ?? "", input.termName ?? "", input.sessionName ?? "",
    input.average ?? "", input.position ?? "", input.publicationStatus ?? "",
    ...(input.cumulativeAverage !== null && input.cumulativeAverage !== undefined
      ? [`cumulative:${input.cumulativeAverage}`]
      : []),
  ].join("|").trim().toLowerCase();
  const raw = checksum(canonical, 29).toUpperCase();
  const code = `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
  const payload = [
    "School OS report card verification",
    `School: ${input.schoolName}`,
    `Pupil: ${input.pupilName}`,
    `Admission no: ${input.admissionNo}`,
    input.className ? `Class: ${input.className}` : "",
    input.termName ? `Term: ${input.termName}` : "",
    input.sessionName ? `Session: ${input.sessionName}` : "",
    input.average !== null && input.average !== undefined ? `Average: ${input.average}%` : "",
    input.cumulativeAverage !== null && input.cumulativeAverage !== undefined ? `Cumulative average: ${input.cumulativeAverage}%` : "",
    input.position ? `Position: ${ordinal(input.position)}` : "",
    `Status: ${input.publicationStatus === "published" ? "Published" : "Draft, not official"}`,
    `Verification code: ${code}`,
    "Confirm this code against the school record in School OS.",
  ].filter(Boolean).join("\n");
  return { code, payload };
}

export function safePrintColour(value: string | null | undefined, fallback = "#0f5c4f") {
  const candidate = value?.trim() ?? "";
  return /^#[0-9a-f]{6}$/i.test(candidate) ? candidate : fallback;
}

export function safeHttpsImageUrl(value: string | null | undefined) {
  const candidate = value?.trim() ?? "";
  if (!candidate) return null;
  if (candidate.startsWith("data:image/png;base64,") || candidate.startsWith("data:image/jpeg;base64,") || candidate.startsWith("data:image/webp;base64,")) {
    return candidate.length <= 2_800_000 ? candidate : null;
  }
  try {
    const url = new URL(candidate);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}
