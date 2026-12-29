import { describe, expect, it } from "vitest";
import { buildResultsReadiness } from "../shared/resultsCore";

const pupils = [
  { studentId: 1, name: "Ada Lovelace", admissionNo: "A1" },
  { studentId: 2, name: "Bola Ahmed", admissionNo: "A2" },
  { studentId: 3, name: "Chidi Okafor", admissionNo: "A3" },
];
const assessments = [
  { id: 10, classId: 5, subjectId: 1, subjectName: "Mathematics", title: "CA", maximumScore: 40, weight: 40, assessmentType: "ca" },
  { id: 11, classId: 5, subjectId: 1, subjectName: "Mathematics", title: "Exam", maximumScore: 60, weight: 60, assessmentType: "exam" },
  { id: 12, classId: 99, subjectId: 1, subjectName: "Other class", title: "Wrong class", maximumScore: 10, weight: 10 },
];
const fullScores = [
  { assessmentId: 10, studentId: 1, score: 36 }, { assessmentId: 11, studentId: 1, score: 54 },
  { assessmentId: 10, studentId: 2, score: 36 }, { assessmentId: 11, studentId: 2, score: 54 },
  { assessmentId: 10, studentId: 3, score: 20 }, { assessmentId: 11, studentId: 3, score: 30 },
];

describe("one click results readiness", () => {
  it("is ready when every CA and exam score is entered, with tied positions", () => {
    const r = buildResultsReadiness({ classId: 5, pupils, assessments, scores: fullScores });
    expect(r.ready).toBe(true);
    expect(r.assessmentCount).toBe(2);
    expect(r.enteredScores).toBe(6);
    expect(r.rows.map(x => [x.name, x.average, x.position])).toEqual([
      ["Ada Lovelace", 90, 1],
      ["Bola Ahmed", 90, 1],
      ["Chidi Okafor", 50, 3],
    ]);
  });

  it("blocks publishing and names the missing score", () => {
    const r = buildResultsReadiness({ classId: 5, pupils, assessments, scores: fullScores.slice(0, 5) });
    expect(r.ready).toBe(false);
    expect(r.missingCount).toBe(1);
    expect(r.missing[0]).toMatchObject({ name: "Chidi Okafor", title: "Exam", subjectName: "Mathematics" });
    expect(r.blockers.join(" ")).toContain("still missing");
  });

  it("blocks empty class, no assessments and already published", () => {
    expect(buildResultsReadiness({ classId: 5, pupils: [], assessments, scores: [] }).ready).toBe(false);
    expect(buildResultsReadiness({ classId: 5, pupils, assessments: [], scores: [] }).blockers.join(" ")).toContain("No CA or exam");
    const pub = buildResultsReadiness({ classId: 5, pupils, assessments, scores: fullScores, publicationStatus: "published" });
    expect(pub.ready).toBe(false);
    expect(pub.alreadyPublished).toBe(true);
  });
});
