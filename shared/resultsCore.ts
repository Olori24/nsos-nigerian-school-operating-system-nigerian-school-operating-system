// One click results: pure readiness and broadsheet rules.
// Callers must scope every row to one school, term and class first.
import { classPositions, remarkFor, weightedSubjectResults, type AssessmentInput, type ScoreInput } from "./competitorCore";

export type ResultPupil = { studentId: number; name: string; admissionNo?: string | null };

export function buildResultsReadiness(input: {
  classId: number;
  pupils: ResultPupil[];
  assessments: (AssessmentInput & { subjectName?: string })[];
  scores: ScoreInput[];
  publicationStatus?: string | null;
}) {
  const assessments = input.assessments.filter(a => a.classId === input.classId && a.maximumScore > 0 && a.weight > 0);
  const scoreKeys = new Set(input.scores.map(s => `${s.assessmentId}:${s.studentId}`));
  const missing: { studentId: number; name: string; assessmentId: number; title: string; subjectName: string }[] = [];
  for (const pupil of input.pupils) {
    for (const a of assessments) {
      if (!scoreKeys.has(`${a.id}:${pupil.studentId}`)) {
        missing.push({ studentId: pupil.studentId, name: pupil.name, assessmentId: a.id, title: a.title, subjectName: a.subjectName ?? `Subject #${a.subjectId}` });
      }
    }
  }
  const computed = input.pupils.map(pupil => {
    const result = weightedSubjectResults({ classId: input.classId, assessments, scores: input.scores, studentId: pupil.studentId });
    return { pupil, ...result, missingCount: missing.filter(m => m.studentId === pupil.studentId).length };
  });
  const positions = classPositions(computed.map(c => ({ studentId: c.pupil.studentId, average: c.average })));
  const rows = computed.map(c => ({
    studentId: c.pupil.studentId,
    name: c.pupil.name,
    admissionNo: c.pupil.admissionNo ?? null,
    average: c.average,
    position: positions.get(c.pupil.studentId) ?? null,
    subjects: c.subjects,
    remark: remarkFor(c.average),
    missingCount: c.missingCount,
  })).sort((a, b) => (a.position ?? 999) - (b.position ?? 999) || a.name.localeCompare(b.name));

  const blockers: string[] = [];
  if (!input.pupils.length) blockers.push("No active pupils are enrolled in this class for the term session.");
  if (!assessments.length) blockers.push("No CA or exam assessments exist for this class and term yet.");
  if (missing.length) blockers.push(`${missing.length} score${missing.length === 1 ? " is" : "s are"} still missing. Enter every score before publishing.`);
  const alreadyPublished = input.publicationStatus === "published";
  if (alreadyPublished) blockers.push("These results are already published and locked.");

  const expectedScores = input.pupils.length * assessments.length;
  return {
    ready: blockers.length === 0,
    alreadyPublished,
    publicationStatus: input.publicationStatus ?? "draft",
    pupilCount: input.pupils.length,
    assessmentCount: assessments.length,
    expectedScores,
    enteredScores: expectedScores - missing.length,
    missingCount: missing.length,
    completePupils: rows.filter(r => r.missingCount === 0 && assessments.length > 0).length,
    missing: missing.slice(0, 200),
    blockers,
    rows,
  };
}
