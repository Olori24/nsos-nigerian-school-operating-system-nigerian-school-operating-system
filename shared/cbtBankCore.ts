// Phase 2 CBT question bank rules. Pure helpers, tenant scoping is the caller's job.
import type { CbtQuestion } from "./allFeaturesCore";

export type BankQuestion = CbtQuestion & { subject: string; className: string; difficulty: "easy" | "medium" | "hard"; status: "active" | "archived" };
export type Presentation = { questionOrder: string[]; optionOrder: Record<string, number[]> };

const clean = (v: unknown, max: number) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);
export function bankFingerprint(q: Pick<BankQuestion, "subject" | "className" | "prompt">) {
  return [q.subject, q.className, q.prompt].map(s => s.trim().toLowerCase()).join("|");
}
export function validateBankQuestion(raw: Partial<BankQuestion>): { ok: true; question: BankQuestion } | { ok: false; error: string } {
  const options = (raw.options ?? []).map(o => clean(o, 500)).filter(Boolean);
  const q: BankQuestion = {
    id: clean(raw.id, 80), subject: clean(raw.subject, 120), className: clean(raw.className, 80),
    topic: clean(raw.topic, 120) || undefined, difficulty: ["easy", "medium", "hard"].includes(raw.difficulty ?? "") ? raw.difficulty! : "medium",
    prompt: clean(raw.prompt, 2000), options, correctIndex: Number(raw.correctIndex), status: raw.status === "archived" ? "archived" : "active",
  };
  if (q.subject.length < 2) return { ok: false, error: "Subject is required." };
  if (!q.className) return { ok: false, error: "Class is required, for example JSS 1 or Primary 5." };
  if (q.prompt.length < 3) return { ok: false, error: "Question text is required." };
  if (options.length < 2 || options.length > 8) return { ok: false, error: "Give 2 to 8 options." };
  if (new Set(options.map(o => o.toLowerCase())).size !== options.length) return { ok: false, error: "Options must not repeat." };
  if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex >= options.length) return { ok: false, error: "Correct answer must point to one option." };
  return { ok: true, question: q };
}
/** Spreadsheet rows with normalised headers (subject, classname, topic, difficulty, prompt, optiona..optionh, correct). */
export function bankRowsToQuestions(rows: Record<string, string>[], defaults: { subject?: string; className?: string } = {}) {
  const questions: BankQuestion[] = []; const errors: { row: number; error: string }[] = []; const seen = new Set<string>();
  rows.forEach((row, i) => {
    const rowNo = Number(row._sourceRow || i + 2);
    const options = ["optiona", "optionb", "optionc", "optiond", "optione", "optionf", "optiong", "optionh"].map(k => row[k] ?? "").filter(v => v.trim());
    const correctRaw = clean(row.correct ?? row.correctanswer ?? row.answer, 20).toUpperCase();
    let correctIndex = /^[A-H]$/.test(correctRaw) ? correctRaw.charCodeAt(0) - 65 : /^[1-8]$/.test(correctRaw) ? Number(correctRaw) - 1 : options.findIndex(o => o.trim().toLowerCase() === correctRaw.toLowerCase());
    const result = validateBankQuestion({ subject: row.subject || defaults.subject, className: row.classname || row.class_name || row.class || defaults.className, topic: row.topic, difficulty: clean(row.difficulty, 20).toLowerCase() as BankQuestion["difficulty"], prompt: row.prompt || row.question, options, correctIndex });
    if (!result.ok) { errors.push({ row: rowNo, error: result.error }); return; }
    const fp = bankFingerprint(result.question);
    if (seen.has(fp)) { errors.push({ row: rowNo, error: "Duplicate question in this file." }); return; }
    seen.add(fp); questions.push(result.question);
  });
  return { questions, errors };
}
function seeded(seed: string) { let h = 2166136261; for (const ch of seed) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822519); h ^= h >>> 13; return ((h >>> 0) % 100000) / 100000; }; }
export function shuffleWithSeed<T>(items: T[], seed: string): T[] {
  const rand = seeded(seed); const out = [...items];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}
export function buildPresentation(questions: CbtQuestion[], seed: string, shuffle = true): Presentation {
  const ordered = shuffle ? shuffleWithSeed(questions, `${seed}:questions`) : questions;
  const optionOrder: Record<string, number[]> = {};
  for (const q of questions) optionOrder[q.id] = shuffle ? shuffleWithSeed(q.options.map((_, i) => i), `${seed}:${q.id}`) : q.options.map((_, i) => i);
  return { questionOrder: ordered.map(q => q.id), optionOrder };
}
export function presentQuestions(questions: CbtQuestion[], p: Presentation) {
  const byId = new Map(questions.map(q => [q.id, q]));
  return p.questionOrder.flatMap(id => { const q = byId.get(id); if (!q) return []; const order = p.optionOrder[id] ?? q.options.map((_, i) => i); return [{ id: q.id, prompt: q.prompt, topic: q.topic, options: order.map(i => q.options[i]) }]; });
}
/** Answers arrive as positions on the shuffled screen; convert back to original option indexes for marking. */
export function unshuffleAnswers(answers: Record<string, number>, p: Presentation) {
  const out: Record<string, number> = {};
  for (const [id, given] of Object.entries(answers)) { const order = p.optionOrder[id]; if (order && Number.isInteger(given) && given >= 0 && given < order.length) out[id] = order[given]; }
  return out;
}
export function remainingSeconds(startedAt: string, durationMinutes: number, now = new Date()) {
  return Math.max(0, Math.floor((Date.parse(startedAt) + durationMinutes * 60000 - now.getTime()) / 1000));
}
export function itemAnalysis(questions: CbtQuestion[], attempts: { result?: { perQuestion?: { questionId: string; correct: boolean; given: number | null }[] } }[]) {
  const submitted = attempts.filter(a => a.result?.perQuestion);
  const rows = questions.map(q => {
    const seen = submitted.flatMap(a => a.result!.perQuestion!.filter(p => p.questionId === q.id));
    const correct = seen.filter(p => p.correct).length;
    return { questionId: q.id, prompt: q.prompt, topic: q.topic ?? null, attempts: seen.length, correct, correctRate: seen.length ? Math.round((correct / seen.length) * 1000) / 10 : null, unanswered: seen.filter(p => p.given === null).length };
  }).sort((a, b) => (a.correctRate ?? 101) - (b.correctRate ?? 101));
  return { submittedAttempts: submitted.length, hardest: rows.slice(0, 10), questions: rows };
}
export function selectBankQuestions(bank: BankQuestion[], input: { subject: string; className: string; topic?: string; difficulty?: string; count: number; seed: string }) {
  const pool = bank.filter(q => q.status === "active" && q.subject.toLowerCase() === input.subject.trim().toLowerCase() && q.className.toLowerCase() === input.className.trim().toLowerCase() && (!input.topic || (q.topic ?? "").toLowerCase() === input.topic.trim().toLowerCase()) && (!input.difficulty || q.difficulty === input.difficulty));
  return { poolSize: pool.length, selected: shuffleWithSeed(pool, input.seed).slice(0, Math.max(1, Math.min(100, input.count))) };
}
