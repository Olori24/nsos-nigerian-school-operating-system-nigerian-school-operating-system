import { describe, expect, it } from "vitest";
import { bankRowsToQuestions, buildPresentation, itemAnalysis, presentQuestions, remainingSeconds, selectBankQuestions, unshuffleAnswers, type BankQuestion } from "../shared/cbtBankCore";
import { markCbtAttempt } from "../shared/allFeaturesCore";

const bank: BankQuestion[] = Array.from({ length: 6 }, (_, i) => ({ id: `q${i + 1}`, subject: "Mathematics", className: "JSS 1", topic: "Number", difficulty: "easy", prompt: `Question ${i + 1}?`, options: ["A", "B", "C"], correctIndex: i % 3, status: "active" }));

describe("phase 2 CBT bank", () => {
  it("imports spreadsheet rows and names bad rows", () => {
    const r = bankRowsToQuestions([
      { _sourceRow: "2", subject: "Mathematics", classname: "JSS 1", topic: "Fractions", difficulty: "easy", prompt: "Half of 10?", optiona: "2", optionb: "5", optionc: "10", correct: "B" },
      { _sourceRow: "3", subject: "Mathematics", classname: "JSS 1", prompt: "Broken?", optiona: "1", correct: "A" },
      { _sourceRow: "4", subject: "Mathematics", classname: "JSS 1", prompt: "Half of 10?", optiona: "2", optionb: "5", correct: "2" },
    ]);
    expect(r.questions).toHaveLength(1);
    expect(r.questions[0].correctIndex).toBe(1);
    expect(r.errors.map(e => e.row)).toEqual([3, 4]);
  });
  it("shuffles per pupil and marks shuffled answers correctly", () => {
    const p1 = buildPresentation(bank, "attempt-one");
    const p2 = buildPresentation(bank, "attempt-two");
    expect(p1.questionOrder).not.toEqual(p2.questionOrder);
    const shown = presentQuestions(bank, p1);
    expect(JSON.stringify(shown)).not.toContain("correctIndex");
    const screenAnswers: Record<string, number> = {};
    for (const q of shown) { const original = bank.find(b => b.id === q.id)!; screenAnswers[q.id] = q.options.indexOf(original.options[original.correctIndex]); }
    const result = markCbtAttempt({ questions: bank, answers: unshuffleAnswers(screenAnswers, p1), startedAt: "2026-12-29T10:00:00Z", submittedAt: "2026-12-29T10:10:00Z", durationMinutes: 30 });
    expect(result.correct).toBe(6);
    expect(result.percentage).toBe(100);
  });
  it("selects only matching active questions and computes remaining time", () => {
    const mixed = [...bank, { ...bank[0], id: "x", className: "JSS 2" }, { ...bank[1], id: "y", status: "archived" as const }];
    const r = selectBankQuestions(mixed, { subject: "mathematics", className: "jss 1", count: 4, seed: "exam" });
    expect(r.poolSize).toBe(6); expect(r.selected).toHaveLength(4);
    expect(remainingSeconds("2026-12-29T10:00:00Z", 30, new Date("2026-12-29T10:29:30Z"))).toBe(30);
    expect(remainingSeconds("2026-12-29T10:00:00Z", 30, new Date("2026-12-29T11:00:00Z"))).toBe(0);
  });
  it("item analysis ranks hardest first", () => {
    const r = itemAnalysis(bank.slice(0, 2), [
      { result: { perQuestion: [{ questionId: "q1", correct: true, given: 0 }, { questionId: "q2", correct: false, given: 0 }] } },
      { result: { perQuestion: [{ questionId: "q1", correct: true, given: 0 }, { questionId: "q2", correct: false, given: null }] } },
    ]);
    expect(r.submittedAttempts).toBe(2);
    expect(r.hardest[0]).toMatchObject({ questionId: "q2", correctRate: 0, unanswered: 1 });
  });
});
