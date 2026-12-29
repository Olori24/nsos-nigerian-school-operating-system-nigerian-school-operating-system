// Affective and psychomotor traits for Nigerian term report cards.
// Pure rules only. Callers must scope pupils and terms to one school first.

export const AFFECTIVE_TRAITS = [
  { key: "punctuality", label: "Punctuality" },
  { key: "neatness", label: "Neatness" },
  { key: "politeness", label: "Politeness" },
  { key: "honesty", label: "Honesty" },
  { key: "cooperation", label: "Cooperation" },
  { key: "leadership", label: "Leadership" },
  { key: "attentiveness", label: "Attentiveness" },
  { key: "obedience", label: "Obedience" },
] as const;

export const PSYCHOMOTOR_TRAITS = [
  { key: "handwriting", label: "Handwriting" },
  { key: "sports", label: "Sports and games" },
  { key: "drawing", label: "Drawing and art" },
  { key: "music", label: "Music" },
  { key: "craft", label: "Craft work" },
  { key: "ict", label: "ICT skills" },
] as const;

export type TraitKey = (typeof AFFECTIVE_TRAITS)[number]["key"] | (typeof PSYCHOMOTOR_TRAITS)[number]["key"];
export type TraitRatings = Partial<Record<string, number>>;

export const TRAIT_SCALE = [
  { value: 5, label: "Excellent" },
  { value: 4, label: "Very good" },
  { value: 3, label: "Good" },
  { value: 2, label: "Fair" },
  { value: 1, label: "Needs support" },
] as const;

const affectiveKeys = new Set<string>(AFFECTIVE_TRAITS.map(t => t.key));
const psychomotorKeys = new Set<string>(PSYCHOMOTOR_TRAITS.map(t => t.key));

/** Keep only known traits with whole number ratings from 1 to 5. Unknown or invalid values are dropped, never guessed. */
export function sanitizeTraitRatings(input: Record<string, unknown> | null | undefined, domain: "affective" | "psychomotor"): TraitRatings {
  const allowed = domain === "affective" ? affectiveKeys : psychomotorKeys;
  const out: TraitRatings = {};
  for (const [key, value] of Object.entries(input ?? {})) {
    if (!allowed.has(key)) continue;
    const rating = Number(value);
    if (Number.isInteger(rating) && rating >= 1 && rating <= 5) out[key] = rating;
  }
  return out;
}

export function traitAverage(ratings: TraitRatings): number | null {
  const values = Object.values(ratings).filter((v): v is number => typeof v === "number" && v >= 1 && v <= 5);
  if (!values.length) return null;
  return Number((values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(2));
}

export function traitRemarkFor(average: number | null): string {
  if (average === null) return "Not yet assessed.";
  if (average >= 4.5) return "Excellent.";
  if (average >= 3.5) return "Very good.";
  if (average >= 2.5) return "Good, keep improving.";
  if (average >= 1.5) return "Needs encouragement.";
  return "Needs close support.";
}

export type TraitsRecord = {
  studentId: number;
  termId: number | null;
  termLabel: string;
  classId: number | null;
  className: string | null;
  affective: TraitRatings;
  psychomotor: TraitRatings;
  affectiveAverage: number | null;
  psychomotorAverage: number | null;
  affectiveRemark: string;
  psychomotorRemark: string;
  status: "complete" | "incomplete" | "recorded";
  assessedCount: number;
  totalTraits: number;
  teacherNote: string | null;
  updatedAt: string | null;
};

export function buildTraitsRecord(input: {
  studentId: number;
  termId?: number | null;
  termLabel: string;
  classId?: number | null;
  className?: string | null;
  affective: Record<string, unknown>;
  psychomotor: Record<string, unknown>;
  teacherNote?: string | null;
  updatedAt?: string | null;
}): TraitsRecord {
  const affective = sanitizeTraitRatings(input.affective, "affective");
  const psychomotor = sanitizeTraitRatings(input.psychomotor, "psychomotor");
  const affectiveAverage = traitAverage(affective);
  const psychomotorAverage = traitAverage(psychomotor);
  const assessedCount = Object.keys(affective).length + Object.keys(psychomotor).length;
  const totalTraits = AFFECTIVE_TRAITS.length + PSYCHOMOTOR_TRAITS.length;
  return {
    studentId: input.studentId,
    termId: input.termId ?? null,
    termLabel: input.termLabel,
    classId: input.classId ?? null,
    className: input.className ?? null,
    affective,
    psychomotor,
    affectiveAverage,
    psychomotorAverage,
    affectiveRemark: traitRemarkFor(affectiveAverage),
    psychomotorRemark: traitRemarkFor(psychomotorAverage),
    status: assessedCount === totalTraits ? "complete" : "incomplete",
    assessedCount,
    totalTraits,
    teacherNote: input.teacherNote?.trim().slice(0, 500) || null,
    updatedAt: input.updatedAt ?? null,
  };
}

/** Normalise a stored payload, including legacy records saved by term label only. */
export function normaliseTraitsPayload(payload: Record<string, any> | null | undefined): TraitsRecord | null {
  if (!payload || typeof payload.studentId !== "number") return null;
  return buildTraitsRecord({
    studentId: payload.studentId,
    termId: typeof payload.termId === "number" ? payload.termId : null,
    termLabel: String(payload.termLabel ?? ""),
    classId: typeof payload.classId === "number" ? payload.classId : null,
    className: payload.className ?? null,
    affective: payload.affective ?? {},
    psychomotor: payload.psychomotor ?? {},
    teacherNote: payload.teacherNote ?? null,
    updatedAt: payload.updatedAt ?? null,
  });
}

export function traitsForPrint(record: TraitsRecord | null) {
  const rows = (defs: readonly { key: string; label: string }[], ratings: TraitRatings) =>
    defs.map(def => ({ key: def.key, label: def.label, rating: ratings[def.key] ?? null }));
  if (!record) {
    return {
      assessed: false,
      complete: false,
      affective: rows(AFFECTIVE_TRAITS, {}),
      psychomotor: rows(PSYCHOMOTOR_TRAITS, {}),
      affectiveAverage: null,
      psychomotorAverage: null,
      affectiveRemark: "Not yet assessed.",
      psychomotorRemark: "Not yet assessed.",
      teacherNote: null,
      assessedCount: 0,
      totalTraits: AFFECTIVE_TRAITS.length + PSYCHOMOTOR_TRAITS.length,
    };
  }
  return {
    assessed: record.assessedCount > 0,
    complete: record.status === "complete",
    affective: rows(AFFECTIVE_TRAITS, record.affective),
    psychomotor: rows(PSYCHOMOTOR_TRAITS, record.psychomotor),
    affectiveAverage: record.affectiveAverage,
    psychomotorAverage: record.psychomotorAverage,
    affectiveRemark: record.affectiveRemark,
    psychomotorRemark: record.psychomotorRemark,
    teacherNote: record.teacherNote,
    assessedCount: record.assessedCount,
    totalTraits: record.totalTraits,
  };
}

export function summariseTraitsClass(pupilIds: number[], records: TraitsRecord[]) {
  const byPupil = new Map(records.map(r => [r.studentId, r]));
  let complete = 0;
  let incomplete = 0;
  let missing = 0;
  for (const id of pupilIds) {
    const record = byPupil.get(id);
    if (!record || record.assessedCount === 0) missing += 1;
    else if (record.status === "complete") complete += 1;
    else incomplete += 1;
  }
  return {
    pupils: pupilIds.length,
    complete,
    incomplete,
    missing,
    completionRate: pupilIds.length ? Math.round((complete / pupilIds.length) * 100) : 0,
  };
}
