import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildParentPortalValue } from "../shared/parentPortalCore";

// Tuesday 29 December 2026, 10:00 in Lagos.
const NOW = new Date("2026-12-29T09:00:00Z");

const data = {
  students: [
    { id: 11, firstName: "Ada", lastName: "Okafor", admissionNo: "NIT/001", status: "active" },
    { id: 12, firstName: "Bola", lastName: "Ade", admissionNo: "NIT/002", status: "active" },
  ],
  enrolments: [
    { id: 1, studentId: 11, classId: 5, status: "active" },
    { id: 2, studentId: 12, classId: 6, status: "active" },
    { id: 3, studentId: 99, classId: 5, status: "active" },
  ],
  classes: [
    { id: 5, name: "JSS 1" },
    { id: 6, name: "Primary 4" },
  ],
  timetable: [
    { id: 1, classId: 5, subjectName: "Mathematics", dayOfWeek: "tuesday", startsAt: "08:00", endsAt: "08:40", room: "Room 3" },
    { id: 2, classId: 5, subjectName: "English Language", dayOfWeek: "tuesday", startsAt: "10:20", endsAt: "11:00", room: null },
    { id: 3, classId: 5, subjectName: "Basic Science", dayOfWeek: "wednesday", startsAt: "08:00", endsAt: "08:40", room: null },
    { id: 4, classId: 6, subjectName: "Mathematics", dayOfWeek: "tuesday", startsAt: "09:00", endsAt: "09:40", room: null },
  ],
  attendance: [
    { id: 1, studentId: 11, attendanceDate: "2026-12-29", status: "present" },
    { id: 2, studentId: 11, attendanceDate: "2026-12-28", status: "present" },
    { id: 3, studentId: 11, attendanceDate: "2026-12-27", status: "late" },
    { id: 4, studentId: 11, attendanceDate: "2026-12-26", status: "absent" },
    { id: 5, studentId: 11, attendanceDate: "2026-12-25", status: "present" },
    { id: 6, studentId: 11, attendanceDate: "2026-11-01", status: "absent" },
    { id: 7, studentId: 12, attendanceDate: "2026-12-29", status: "absent" },
  ],
  invoices: [
    { id: 21, studentId: 11, invoiceNo: "INV-21", total: "120000", amountPaid: "70000", status: "partial", dueDate: "2026-12-20", issueDate: "2026-12-01" },
    { id: 22, studentId: 11, invoiceNo: "INV-22", total: "30000", amountPaid: "30000", status: "paid", dueDate: "2026-11-20", issueDate: "2026-11-01" },
    { id: 23, studentId: 11, invoiceNo: "INV-DRAFT", total: "999999", amountPaid: "0", status: "draft", dueDate: "2026-12-01", issueDate: "2026-12-01" },
    { id: 24, studentId: 11, invoiceNo: "INV-VOID", total: "888888", amountPaid: "0", status: "void", dueDate: "2026-12-01", issueDate: "2026-12-01" },
    { id: 25, studentId: 12, invoiceNo: "INV-25", total: "45000", amountPaid: "0", status: "issued", dueDate: "2027-01-02", issueDate: "2026-12-20" },
  ],
  payments: [
    { id: 31, invoiceId: 21, receiptNo: "REC-31", amount: "70000", paidOn: "2026-12-15", method: "bank_transfer" },
    { id: 32, invoiceId: 999, receiptNo: "REC-OTHER", amount: "5000", paidOn: "2026-12-28", method: "cash" },
  ],
  reportCards: [
    {
      studentId: 11,
      termId: 3,
      average: 78.5,
      position: 4,
      publishedAt: "2026-12-24",
      entries: [
        { subject: "Mathematics", subjectTotal: 92, percentage: 90 },
        { subject: "Mathematics", subjectTotal: 92, percentage: 94 },
        { subject: "English Language", subjectTotal: 64, percentage: 64 },
        { subject: "Basic Science", subjectTotal: 79.5, percentage: 80 },
      ],
    },
  ],
};

describe("phase 2 parent portal value", () => {
  it("builds today per child from linked records only", () => {
    const value = buildParentPortalValue(data, NOW);
    expect(value.weekday).toBe("tuesday");
    expect(value.children).toHaveLength(2);
    const ada = value.children[0];
    expect(ada.className).toBe("JSS 1");
    expect(ada.todayStatus).toBe("present");
    expect(ada.attendanceRate30).toBe(80);
    expect(ada.attendanceRecords30).toBe(5);
    expect(ada.absent30).toBe(1);
    expect(ada.lessonsToday.map(item => item.subjectName)).toEqual(["Mathematics", "English Language"]);
    expect(ada.nextLesson?.subjectName).toBe("English Language");
    expect(ada.firstLessonTomorrow?.subjectName).toBe("Basic Science");
    expect(value.totals).toMatchObject({ children: 2, presentToday: 1, absentToday: 1, notMarkedToday: 0 });
  });

  it("hides draft and void invoices and prioritises overdue fees", () => {
    const ada = buildParentPortalValue(data, NOW).children[0];
    expect(ada.feeBalance).toBe(50000);
    expect(ada.overdueAmount).toBe(50000);
    expect(ada.overdueCount).toBe(1);
    expect(ada.nextDue).toMatchObject({ invoiceNo: "INV-21", amount: 50000, dueDate: "2026-12-20" });
    expect(ada.latestReceipt).toMatchObject({ receiptNo: "REC-31", amount: 70000, method: "bank transfer" });
    expect(ada.actions[0].id).toBe("fees-overdue");
    expect(ada.summaryText).not.toContain("999999");
    expect(ada.summaryText).not.toMatch(/[—–]/);
  });

  it("shows result strength, support subject and absent action without inventing facts", () => {
    const value = buildParentPortalValue(data, NOW);
    expect(value.children[0].latestResult).toMatchObject({
      average: 78.5,
      position: 4,
      strongestSubject: "Mathematics",
      weakestSubject: "English Language",
    });
    expect(value.children[0].actions.map(item => item.id)).toContain("result-published");
    expect(value.children[1].actions[0].id).toBe("absent-today");
    expect(value.children[1].latestResult).toBeNull();
    expect(value.children[1].summaryText).toContain("none yet");
  });

  it("states pending register plainly and never calls it absence", () => {
    const value = buildParentPortalValue({ students: [{ id: 1, firstName: "Chidi", lastName: "Eze" }] }, NOW);
    expect(value.children[0].todayStatus).toBeNull();
    expect(value.children[0].actions.map(item => item.id)).toContain("register-pending");
    expect(value.children[0].actions.find(item => item.id === "register-pending")?.detail).toContain("does not mean your child is absent");
    expect(value.totals.actions).toBe(0);
  });

  it("keeps server extras scoped to linked learners and wired for parents", () => {
    const db = readFileSync("server/db/core.ts", "utf8");
    const home = readFileSync("client/src/pages/Home.tsx", "utf8");
    const ui = readFileSync("client/src/components/ParentPortalValue.tsx", "utf8");
    expect(db).toContain("getFamilyPortalExtras");
    expect(db).toContain('item.status !== "draft" && item.status !== "void"');
    expect(db).toContain("inArray(enrollments.studentId, studentIds)");
    expect(db).toContain("inArray(payments.invoiceId, invoiceIds)");
    expect(home).toContain('role === "parent" && <ParentPortalValue data={guardian.data} />');
    expect(ui).toContain("Today for your child");
    expect(ui).toContain("Copy family summary");
    expect(ui).toContain("Draft invoices, unpublished results and draft promotion and graduation recommendations stay hidden");
  });
});
