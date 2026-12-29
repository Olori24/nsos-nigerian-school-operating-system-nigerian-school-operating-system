import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildLessonNote, buildReportComments, buildSchemeDraft, classInsight, type ClassSnapshot } from "../shared/teacherCopilotCore";

const snapshot: ClassSnapshot = {
  className: "JSS 1", subjectName: "Mathematics", termName: "First Term", pupilCount: 32,
  schemeRows: [
    { weekNo: 3, topic: "Fractions", objectives: "Add fractions with the same denominator; Explain equivalent fractions", resources: "Fraction chart, board" },
    { weekNo: 4, topic: "Decimals", objectives: "Convert fractions to decimals", resources: "Place value chart" },
    { weekNo: 5, topic: "Percentages" },
  ],
  assessedPupils: 30, assessmentCount: 3, averagePercent: 44.5, attendanceRate: 88.2, attendanceRecords: 640,
};

describe("phase 2 teacher copilot", () => {
  it("builds a lesson note from the scheme row and slows pace for a weak class", () => {
    const draft = buildLessonNote({ snapshot, weekNo: 4, durationMinutes: 40 });
    expect(draft.topic).toBe("Decimals");
    expect(draft.pace).toBe("support");
    expect(draft.body).toContain("Convert fractions to decimals");
    expect(draft.body).toContain("Place value chart");
    expect(draft.body).toContain("Last scheme topic was Week 3: Fractions");
    expect(draft.body).toContain("Class average is 44.5%");
    expect(draft.body).toContain("Exit ticket");
    expect(draft.body).toContain("Week 5: Percentages");
    expect(draft.body).not.toMatch(/[—–]/);
  });

  it("is deterministic and states gaps instead of inventing data", () => {
    const empty: ClassSnapshot = { ...snapshot, schemeRows: [], pupilCount: 0, assessedPupils: 0, assessmentCount: 0, averagePercent: null, attendanceRate: null, attendanceRecords: 0 };
    const a = buildLessonNote({ snapshot: empty, weekNo: 1, topic: "Whole numbers" });
    const b = buildLessonNote({ snapshot: empty, weekNo: 1, topic: "Whole numbers" });
    expect(a.body).toBe(b.body);
    expect(a.warnings.length).toBeGreaterThanOrEqual(3);
    expect(a.body).toContain("No assessed scores yet");
    expect(classInsight(empty).pace).toBe("standard");
    expect(() => buildLessonNote({ snapshot: empty, weekNo: 1 })).toThrow(/Give a topic/);
  });

  it("builds a scheme only from teacher topics or existing rows, with checkpoints", () => {
    const draft = buildSchemeDraft({ snapshot, topics: ["Fractions", "Decimals", "Percentages", "Ratio"], startWeek: 3 });
    expect(draft.rows.map(r => r.weekNo)).toEqual([3, 4, 5, 6]);
    expect(draft.rows[0].fromScheme).toBe(true);
    expect(draft.rows[0].objectives).toContain("Add fractions");
    expect(draft.rows[3].assessment).toContain("Checkpoint");
    expect(draft.body).toContain("No topic was invented");
    const fromScheme = buildSchemeDraft({ snapshot, topics: [] });
    expect(fromScheme.rows.map(r => r.topic)).toEqual(["Fractions", "Decimals", "Percentages"]);
    expect(() => buildSchemeDraft({ snapshot: { ...snapshot, schemeRows: [] }, topics: [] })).toThrow(/will not invent/);
  });

  it("writes report comments only from scores and attendance on record", () => {
    const result = buildReportComments([
      { studentId: 11, firstName: "Ada", lastName: "Okafor", averagePercent: 86, assessedCount: 6, attendanceRate: 96, attendanceRecords: 50, strongestSubject: "Mathematics", weakestSubject: "English Language" },
      { studentId: 12, firstName: "Bola", lastName: "Ade", averagePercent: 38, assessedCount: 5, attendanceRate: 62, attendanceRecords: 50, strongestSubject: "Basic Science", weakestSubject: "Mathematics" },
      { studentId: 13, firstName: "Chidi", lastName: "Eze", averagePercent: null, assessedCount: 0, attendanceRate: null, attendanceRecords: 0 },
    ], { className: "JSS 1", termName: "First Term" });
    expect(result.summary).toMatchObject({ pupils: 3, assessed: 2, missingScores: 1, needingSupport: 1, stretch: 1 });
    expect(result.comments[0].comment).toContain("average of 86%");
    expect(result.comments[0].comment).toContain("strongest subject on record is Mathematics");
    expect(result.comments[1].comment).toContain("Attendance is low at 62%");
    expect(result.comments[2].comment).toContain("no assessed scores on record");
    expect(result.comments[2].comment).toContain("Do not publish");
    expect(result.body).not.toMatch(/well behaved|punctual|hardworking|—|–/i);
  });

  it("keeps the workspace teacher approved, deterministic and wired into Operations Plus", () => {
    const ui = readFileSync("client/src/components/TeacherCopilotWorkspace.tsx", "utf8");
    const workbench = readFileSync("client/src/components/AllFeaturesWorkbench.tsx", "utf8");
    const routes = readFileSync("server/routers/nsos.ts", "utf8");
    expect(workbench).toContain("<TeacherCopilotWorkspace schoolId={schoolId} />");
    expect(ui).toContain("no AI model and no cost");
    expect(ui).toContain("I have read and edited this draft and I approve it");
    expect(ui).toContain("disabled={!reviewed");
    expect(routes).toContain("teacherCopilotComments");
    expect(routes).toContain('saveTeacherCopilot: managementProcedure("academics.write")');
  });
});
