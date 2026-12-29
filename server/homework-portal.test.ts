import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  buildFamilyHomework,
  homeworkUrgency,
  isLateSubmission,
  summariseHomework,
  validateHomework,
  type Homework,
  type HomeworkSubmission,
} from "../shared/homeworkCore";

// Tuesday 29 December 2026 in Lagos.
const NOW = new Date("2026-12-29T09:00:00Z");

const homework: Homework[] = [
  {
    id: "hw-1", classId: 5, className: "JSS 1", subjectId: 1, subjectName: "Mathematics",
    title: "Fractions worksheet", instructions: "Answer questions 1 to 10 and show working.",
    dueDate: "2026-12-29", maxScore: 10, status: "open", createdAt: "2026-12-28T10:00:00Z", teacherName: null,
  },
  {
    id: "hw-2", classId: 5, className: "JSS 1", subjectId: 2, subjectName: "English Language",
    title: "Comprehension passage", instructions: "Read the passage and answer in full sentences.",
    dueDate: "2026-12-27", maxScore: 20, status: "open", createdAt: "2026-12-24T10:00:00Z", teacherName: null,
  },
  {
    id: "hw-3", classId: 6, className: "Primary 4", subjectId: 1, subjectName: "Mathematics",
    title: "Times tables", instructions: "Write the 7 times table.",
    dueDate: "2026-12-30", maxScore: 10, status: "open", createdAt: "2026-12-28T10:00:00Z", teacherName: null,
  },
  {
    id: "hw-4", classId: 5, className: "JSS 1", subjectId: 3, subjectName: "Basic Science",
    title: "Old archived task", instructions: "Archived work stays hidden.",
    dueDate: "2026-12-20", maxScore: 10, status: "archived", createdAt: "2026-12-18T10:00:00Z", teacherName: null,
  },
];

const submissions: HomeworkSubmission[] = [
  {
    id: "hw-2:11", homeworkId: "hw-2", studentId: 11, studentName: "Ada Okafor",
    answer: "The passage is about a market.", status: "marked", submittedAt: "2026-12-28T18:00:00Z",
    late: true, score: 16, feedback: "Good full sentences.", markedAt: "2026-12-29T08:00:00Z", parentSeenAt: "2026-12-28T19:00:00Z",
  },
  {
    id: "hw-1:99", homeworkId: "hw-1", studentId: 99, studentName: "Other Child",
    answer: "Another family answer.", status: "submitted", submittedAt: "2026-12-29T07:00:00Z",
    late: false, score: null, feedback: null, markedAt: null, parentSeenAt: null,
  },
];

describe("homework portal core", () => {
  it("validates teacher input plainly", () => {
    expect(validateHomework({ title: "Hi", instructions: "Do it", dueDate: "2026-12-30" }).ok).toBe(false);
    expect(validateHomework({ title: "Fractions", instructions: "Answer 1 to 10", dueDate: "30-12-2026" }).ok).toBe(false);
    expect(validateHomework({ title: "Fractions", instructions: "Answer 1 to 10", dueDate: "2026-12-30", maxScore: 0 }).ok).toBe(false);
    const good = validateHomework({ title: " Fractions ", instructions: " Answer 1 to 10 ", dueDate: "2026-12-30", maxScore: 10 });
    expect(good).toEqual({ ok: true, title: "Fractions", instructions: "Answer 1 to 10", dueDate: "2026-12-30", maxScore: 10 });
  });

  it("classifies urgency in Lagos dates", () => {
    expect(homeworkUrgency(homework[0], "2026-12-29")).toBe("due_today");
    expect(homeworkUrgency(homework[1], "2026-12-29")).toBe("overdue");
    expect(homeworkUrgency(homework[2], "2026-12-29")).toBe("due_soon");
    expect(homeworkUrgency({ status: "closed", dueDate: "2026-12-20" }, "2026-12-29")).toBe("closed");
    expect(isLateSubmission("2026-12-27", "2026-12-28T18:00:00Z")).toBe(true);
    expect(isLateSubmission("2026-12-29", "2026-12-29T20:00:00Z")).toBe(false);
  });

  it("summarises teacher marking load", () => {
    const summary = summariseHomework(homework, submissions, "2026-12-29");
    expect(summary.total).toBe(3);
    expect(summary.open).toBe(3);
    expect(summary.overdue).toBe(1);
    expect(summary.dueToday).toBe(1);
    expect(summary.submitted).toBe(2);
    expect(summary.marked).toBe(1);
    expect(summary.awaitingMarking).toBe(1);
    expect(summary.averagePercent).toBe(80);
  });

  it("shows each family only its ward class homework and marks", () => {
    const children = buildFamilyHomework(
      {
        students: [
          { id: 11, firstName: "Ada", lastName: "Okafor" },
          { id: 12, firstName: "Bola", lastName: "Ade" },
        ],
        enrolments: [
          { id: 1, studentId: 11, classId: 5, status: "active" },
          { id: 2, studentId: 12, classId: 6, status: "active" },
        ],
        classes: [
          { id: 5, name: "JSS 1" },
          { id: 6, name: "Primary 4" },
        ],
        homework,
        homeworkSubmissions: submissions,
      },
      NOW,
    );
    const ada = children[0];
    expect(ada.items.map(item => item.homework.id)).toEqual(["hw-1", "hw-2"]);
    expect(ada.dueCount).toBe(1);
    expect(ada.overdueCount).toBe(0);
    expect(ada.markedCount).toBe(1);
    expect(ada.items[1].stateLabel).toBe("Marked 16 of 20");
    expect(ada.summaryText).toContain("1 homework still to do");
    expect(JSON.stringify(ada)).not.toContain("Other Child");
    expect(JSON.stringify(ada)).not.toContain("Times tables");
    const bola = children[1];
    expect(bola.items.map(item => item.homework.id)).toEqual(["hw-3"]);
    expect(bola.dueCount).toBe(1);
  });

  it("wires teacher, parent and pupil routes with scoped access", () => {
    const core = readFileSync("server/db/core.ts", "utf8");
    const router = readFileSync("server/routers/nsos.ts", "utf8");
    const home = readFileSync("client/src/pages/Home.tsx", "utf8");
    const workbench = readFileSync("client/src/components/AllFeaturesWorkbench.tsx", "utf8");
    expect(core).toContain("opsCreateHomework");
    expect(core).toContain("opsMarkHomework");
    expect(core).toContain("Only the pupil can submit homework");
    expect(core).toContain("not linked to your guardian record");
    expect(core).toContain("already marked");
    expect(router).toContain("homeworkOverview");
    expect(router).toContain("submitHomework: familyPortalProcedure");
    expect(router).toContain("acknowledgeHomework: familyPortalProcedure");
    expect(home).toContain("FamilyHomework");
    expect(workbench).toContain("HomeworkWorkspace");
    for (const source of [core, router]) {
      expect(source).not.toContain("homework_submission\", recordId: input.homeworkId");
    }
  });
});
