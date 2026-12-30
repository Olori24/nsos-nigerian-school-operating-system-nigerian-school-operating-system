import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { absenceAlertKey, absenceAlertWindow, absenceDateLabel, absenceQueueDecision, classRegisterGaps, lagosDateKey, registerSummary, renderAbsenceAlert } from "../shared/absenceAlertCore";

describe("Absence alert before 9am core", () => {
  it("uses the Lagos date and 9am window, not server UTC", () => {
    // 2026-12-29 07:30 UTC is 08:30 in Lagos.
    const morning = new Date("2026-12-29T07:30:00.000Z");
    expect(lagosDateKey(morning)).toBe("2026-12-29");
    expect(absenceAlertWindow(morning)).toMatchObject({ date: "2026-12-29", timeLabel: "08:30", beforeNine: true, minutesToNine: 30 });
    // 2026-12-28 23:30 UTC is already 2026-12-29 00:30 in Lagos.
    expect(lagosDateKey(new Date("2026-12-28T23:30:00.000Z"))).toBe("2026-12-29");
    expect(absenceAlertWindow(new Date("2026-12-29T08:15:00.000Z"))).toMatchObject({ timeLabel: "09:15", beforeNine: false, minutesToNine: -15 });
    expect(absenceDateLabel("2026-12-29")).toContain("29 December 2026");
  });

  it("renders an exact alert naming pupil, class, date and school", () => {
    const body = renderAbsenceAlert({ guardianFirstName: "Ada", studentName: "Tobi Ade", className: "Primary 4", schoolName: "Bright School", dateKey: "2026-12-29", isToday: true });
    expect(body).toContain("Hello Ada, Tobi Ade (Primary 4) was marked absent today");
    expect(body).toContain("29 December 2026");
    expect(body).toContain("Bright School");
    expect(body).toContain("confirm Tobi is safe");
    const past = renderAbsenceAlert({ guardianFirstName: "Ada", studentName: "Tobi Ade", schoolName: "Bright School", dateKey: "2026-12-28", isToday: false });
    expect(past).toContain("marked absent on");
    expect(past).not.toContain("today");
  });

  it("queues only consented guardians, once per pupil per day, siblings separate", () => {
    expect(absenceQueueDecision({ hasGuardian: true, consent: "consented", phone: "08031234567", existingStatus: null })).toEqual({ queue: true });
    expect(absenceQueueDecision({ hasGuardian: false, consent: "consented", phone: "08031234567", existingStatus: null })).toEqual({ queue: false, reason: "no_guardian" });
    expect(absenceQueueDecision({ hasGuardian: true, consent: "opted_out", phone: "08031234567", existingStatus: null })).toEqual({ queue: false, reason: "opted_out" });
    expect(absenceQueueDecision({ hasGuardian: true, consent: "not_recorded", phone: "08031234567", existingStatus: null })).toEqual({ queue: false, reason: "no_consent" });
    expect(absenceQueueDecision({ hasGuardian: true, consent: "consented", phone: "123", existingStatus: null })).toEqual({ queue: false, reason: "no_valid_phone" });
    expect(absenceQueueDecision({ hasGuardian: true, consent: "consented", phone: "08031234567", existingStatus: "queued" })).toEqual({ queue: false, reason: "already_queued" });
    expect(absenceQueueDecision({ hasGuardian: true, consent: "consented", phone: "08031234567", existingStatus: "sent_manual" })).toEqual({ queue: false, reason: "already_sent" });
    expect(absenceAlertKey({ guardianId: 7, studentId: 11, dateKey: "2026-12-29" })).not.toBe(absenceAlertKey({ guardianId: 7, studentId: 12, dateKey: "2026-12-29" }));
  });

  it("counts register completeness and class gaps, excused separate from absent", () => {
    const records = [
      { studentId: 1, status: "present" as const },
      { studentId: 2, status: "late" as const },
      { studentId: 3, status: "absent" as const },
      { studentId: 4, status: "excused" as const },
      { studentId: 99, status: "absent" as const },
    ];
    expect(registerSummary({ enrolledStudentIds: [1, 2, 3, 4, 5], records })).toEqual({ enrolled: 5, marked: 4, unmarked: 1, present: 1, late: 1, absent: 1, excused: 1, complete: false });
    expect(classRegisterGaps({
      classes: [
        { classId: 1, className: "Primary 4", studentIds: [1, 2, 5] },
        { classId: 2, className: "Primary 5", studentIds: [3, 4] },
      ],
      records,
    })).toEqual([{ classId: 1, className: "Primary 4", enrolled: 3, marked: 2, unmarked: 1 }]);
  });

  it("panel sits in Attendance, manual first, queueing into the WhatsApp desk", () => {
    const panel = readFileSync(new URL("../client/src/components/AbsenceAlert.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    expect(home).toContain("<AbsenceAlert schoolId={schoolId}");
    expect(panel).toContain("Absence alerts for parents");
    expect(panel).toContain("Nothing sends automatically");
    expect(panel).toContain("Excused pupils are never alerted");
    expect(panel).toContain("Register not complete yet");
    expect(core).toContain("absenceAlertOverview");
    expect(core).toContain("queueAbsenceAlerts");
    expect(core).toContain('subject: "absence_alert"');
  });
});
