import { describe, expect, it } from "vitest";
import { buildMorningBriefProgram, morningBriefIntents, morningBriefPriorities, naira, type MorningBriefInput } from "../shared/morningBriefCore";

const base: MorningBriefInput = {
  schoolName: "Practice School",
  dateLabel: "Tuesday 29 December 2026",
  fees: { collected: 450000, outstanding: 125000, overdue: 80000, collectionRate: 78.26, debtorCount: 9, defaultersTodayCount: 2, topDebtors: [{ name: "Ada Practice", className: "Primary 4", outstanding: 45000, overdueDays: 12 }] },
  absence: { absentPupils: 3, readyToQueue: 2, alreadyQueued: 1, unmarked: 5, marked: 95, enrolled: 100, beforeNine: true, minutesToNine: 24 },
  whatsapp: { guardians: 80, consented: 61, queued: 4, sentManual: 17, noConsent: 19 },
  results: { termCount: 1, classCount: 6 },
};

describe("owner morning brief", () => {
  it("puts register first, then absence, fees due today and the parent queue", () => {
    expect(morningBriefPriorities(base)).toEqual([
      "Finish the register: 5 pupils unmarked",
      "Queue 2 absence alerts for parents",
      "2 fee promises or dues land today",
      "Send 4 queued WhatsApp messages by hand",
    ]);
  });

  it("builds an OpenUI program with only allowlisted navigation intents", () => {
    const program = buildMorningBriefProgram(base);
    expect(program).toContain("root = MorningBriefPanel([hero, fees, absence, whatsapp, results])");
    for (const label of Object.keys(morningBriefIntents)) expect(program).toContain(label);
    expect(program).not.toContain("PayNow");
    expect(program).not.toContain("RawHTML");
    expect(program).toContain("NGN 125,000");
    expect(program).toContain("fees = FeeRecoveryCard(");
    expect(program).toContain("absence = AbsenceQueueCard(");
    expect(program).toContain("whatsapp = ParentDeskCard(");
    expect(program).toContain("results = ResultsReadinessCard(");
    expect(program).toContain("Absent today|3 pupils");
  });

  it("escapes school and pupil names so data cannot break the program", () => {
    const program = buildMorningBriefProgram({
      ...base,
      schoolName: 'Bad "School"\nroot = Evil()',
      fees: { ...base.fees, topDebtors: [{ name: 'Ada "x"', className: "P4", outstanding: 1000, overdueDays: 0 }] },
    });
    expect(program.split("\n")).toHaveLength(6);
    expect(program).toContain('Bad \\"School\\"\\nroot = Evil()');
  });

  it("says calm plainly when nothing needs attention and formats naira", () => {
    const calm = morningBriefPriorities({
      ...base,
      fees: { ...base.fees, overdue: 0, defaultersTodayCount: 0 },
      absence: { ...base.absence, unmarked: 0, readyToQueue: 0 },
      whatsapp: { ...base.whatsapp, queued: 0 },
    });
    expect(calm[0]).toContain("Nothing urgent");
    expect(naira(1234567.6)).toBe("NGN 1,234,568");
    expect(naira(Number.NaN)).toBe("NGN 0");
  });
});
