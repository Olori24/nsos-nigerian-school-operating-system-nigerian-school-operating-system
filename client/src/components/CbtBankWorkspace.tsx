import { trpc } from "@/lib/trpc";
import { parseMigrationFile } from "@/lib/migrationGrid";
import { bankRowsToQuestions, type BankQuestion } from "@shared/cbtBankCore";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

const input = "min-h-11 w-full min-w-0 rounded-lg border border-[#dde7e4] bg-[#f9fdfc] px-3 text-base sm:text-sm";
const btn = "min-h-11 rounded-md bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const ghost = "min-h-11 rounded-md border border-[#cae1d9] bg-white px-4 py-2.5 text-sm font-bold text-[#0d4230] disabled:opacity-50";
const note = "mt-1 text-xs leading-5 text-[#53698c]";
const err = (e: { message: string }) => toast.error(e.message);
type Attempt = { attemptId: string; examId: string; startedAt: string; durationMinutes: number; remainingSeconds: number; status: string; answers: Record<string, number>; questions: { id: string; prompt: string; topic?: string; options: string[] }[]; result: { correct: number; total: number; percentage: number; expired: boolean } | null };
const clock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

export function CbtBankWorkspace({ schoolId }: { schoolId: number }) {
  const bank = trpc.nsos.ops.cbtBank.useQuery({ schoolId });
  const [subject, setSubject] = useState("Mathematics");
  const [className, setClassName] = useState("JSS 1");
  const [title, setTitle] = useState("Mathematics mock");
  const [count, setCount] = useState(20);
  const [duration, setDuration] = useState(30);
  const [studentId, setStudentId] = useState("");
  const [examId, setExamId] = useState(() => localStorage.getItem(`nsos-cbt-exam-${schoolId}`) ?? "");
  const [preview, setPreview] = useState<{ questions: BankQuestion[]; errors: { row: number; error: string }[]; file: string } | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [remaining, setRemaining] = useState(0);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<{ submittedAttempts: number; hardest: { questionId: string; prompt: string; topic: string | null; attempts: number; correctRate: number | null }[] } | null>(null);
  const submittedRef = useRef(false);
  const answersRef = useRef<Record<string, number>>({});

  const importQuestions = trpc.nsos.ops.importCbtQuestions.useMutation({ onSuccess: r => { toast.success(`${r.imported} questions added to the bank.${r.skipped.length ? ` ${r.skipped.length} skipped.` : ""}`); setPreview(null); void bank.refetch(); }, onError: err });
  const archive = trpc.nsos.ops.archiveCbtQuestion.useMutation({ onSuccess: () => { toast.success("Question archived. Past exams stay unchanged."); void bank.refetch(); }, onError: err });
  const createExam = trpc.nsos.ops.createCbtExamFromBank.useMutation({ onSuccess: r => { setExamId(r.examId); localStorage.setItem(`nsos-cbt-exam-${schoolId}`, r.examId); toast.success(`Mock ready with ${r.questionCount} questions from a bank of ${r.poolSize}.`); }, onError: err });
  const start = trpc.nsos.ops.startCbtAttempt.useMutation({ onSuccess: r => { submittedRef.current = false; setAttempt(r as Attempt); setAnswers({}); setRemaining(r.remainingSeconds); localStorage.setItem(`nsos-cbt-attempt-${schoolId}`, r.attemptId); toast.success("Attempt started. Questions and options are shuffled for this pupil."); }, onError: err });
  const resume = trpc.nsos.ops.resumeCbtAttempt.useQuery({ schoolId, attemptId: localStorage.getItem(`nsos-cbt-attempt-${schoolId}`) ?? "" }, { enabled: false });
  const save = trpc.nsos.ops.saveCbtAnswers.useMutation({ onSuccess: r => setSavedAt(new Date(r.savedAt).toLocaleTimeString()), onError: err });
  const submit = trpc.nsos.ops.submitCbtAttempt.useMutation({ onSuccess: r => { submittedRef.current = true; setAttempt(prev => prev ? { ...prev, status: "submitted", result: r } : prev); localStorage.removeItem(`nsos-cbt-attempt-${schoolId}`); localStorage.removeItem(`nsos-cbt-answers-${r.attemptId ?? ""}`); if (attempt) localStorage.removeItem(`nsos-cbt-answers-${attempt.attemptId}`); toast.success(`Auto-marked: ${r.correct}/${r.total} (${r.percentage}%).`); }, onError: err });
  const analyse = trpc.nsos.ops.cbtItemAnalysis.useQuery({ schoolId, examId }, { enabled: false });

  const doSubmit = () => { if (attempt && !submittedRef.current && !submit.isPending) submit.mutate({ schoolId, attemptId: attempt.attemptId, answers: answersRef.current }); };
  useEffect(() => {
    if (!attempt || attempt.status === "submitted") return;
    const t = setInterval(() => setRemaining(prev => { if (prev <= 1) { clearInterval(t); doSubmit(); return 0; } return prev - 1; }), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt?.attemptId, attempt?.status]);
  useEffect(() => {
    if (!attempt || attempt.status === "submitted" || !Object.keys(answers).length) return;
    answersRef.current = answers; localStorage.setItem(`nsos-cbt-answers-${attempt.attemptId}`, JSON.stringify(answers));
    const t = setTimeout(() => save.mutate({ schoolId, attemptId: attempt.attemptId, answers }), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [answers]);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const grid = await parseMigrationFile(file);
      const parsed = bankRowsToQuestions(grid.rows, { subject, className });
      setPreview({ ...parsed, file: file.name });
      toast.success(`${parsed.questions.length} questions ready to review. Nothing saved yet.`);
    } catch (e) { toast.error(e instanceof Error ? e.message : "Could not read that file."); }
  };
  const resumeAttempt = async () => {
    const r = await resume.refetch();
    if (!r.data) return toast.error("No saved attempt found on this device.");
    submittedRef.current = r.data.status === "submitted";
    const local = localStorage.getItem(`nsos-cbt-answers-${r.data.attemptId}`);
    setAttempt(r.data as Attempt); setAnswers(local ? JSON.parse(local) : r.data.answers); setRemaining(r.data.remainingSeconds);
    toast.success(r.data.status === "submitted" ? "Submitted attempt restored." : "Attempt resumed with saved answers.");
  };
  const groups = bank.data?.groups ?? [];
  const matching = useMemo(() => groups.filter(g => g.subject.toLowerCase() === subject.trim().toLowerCase() && g.className.toLowerCase() === className.trim().toLowerCase())[0]?.active ?? 0, [groups, subject, className]);

  return <section className="min-w-0 overflow-hidden rounded-lg border border-[#dde7e4] bg-white">
    <div className="bg-[#092a1f] p-5 text-white sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[#d8b45a]">Phase 2 CBT</p>
      <h3 className="mt-1 text-2xl font-semibold">Question bank schools can trust</h3>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-white/75">Import by subject and class, shuffle every pupil paper, autosave every answer, resume after power cut, then see the hardest questions. Internal mock only, never WAEC, NECO or JAMB.</p>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[["Bank questions", bank.data?.active ?? 0], ["Ready for this class", matching], ["Subject groups", groups.length]].map(([label, value]) => <div key={label} className="rounded-md bg-white/10 p-3"><p className="text-xl font-semibold">{value}</p><p className="text-[11px] font-bold uppercase tracking-wide text-white/65">{label}</p></div>)}
      </div>
    </div>
    <div className="grid gap-5 p-5 sm:p-6">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-bold">Subject<input aria-label="CBT subject" className={input} value={subject} onChange={e => setSubject(e.target.value)} /></label>
        <label className="grid gap-1 text-sm font-bold">Class<input aria-label="CBT class" className={input} value={className} onChange={e => setClassName(e.target.value)} placeholder="JSS 1" /></label>
      </div>

      <div className="rounded-lg bg-[#f6fbf9] p-4">
        <h4 className="font-semibold text-[#0d4230]">1. Import questions</h4>
        <p className={note}>Excel .xlsx, CSV or TSV, parsed on this device and previewed before saving. Headers: subject, className, topic, difficulty, prompt, optionA, optionB, optionC, optionD, correct. Correct can be A to D or 1 to 4. Word files: save the table as Excel or CSV first.</p>
        <label className={`${btn} mt-3 inline-flex cursor-pointer items-center`}>Choose question file<input aria-label="CBT question file" type="file" accept=".xlsx,.csv,.tsv,.txt" className="sr-only" onChange={e => void onFile(e.target.files?.[0])} /></label>
        {preview && <div className="mt-3 grid gap-2 rounded-md bg-white p-3 text-sm">
          <p><b>{preview.file}:</b> {preview.questions.length} ready, {preview.errors.length} rows need fixing.</p>
          {preview.errors.slice(0, 6).map(e => <p key={`${e.row}-${e.error}`} className="text-[#9a3412]">Row {e.row}: {e.error}</p>)}
          {preview.questions.slice(0, 3).map(q => <p key={q.prompt} className="text-[#183f7d]">{q.subject} · {q.className} · {q.prompt}</p>)}
          <button className={btn} disabled={!preview.questions.length || importQuestions.isPending} onClick={() => importQuestions.mutate({ schoolId, questions: preview.questions.map(({ id: _id, status: _s, ...q }) => q) })}>Save {preview.questions.length} to bank</button>
        </div>}
        {!!bank.data?.questions.length && <details className="mt-3"><summary className="cursor-pointer text-sm font-bold text-[#0f5c4f]">Review bank questions</summary>
          <ul className="mt-2 grid gap-2">{bank.data.questions.filter(q => q.status === "active").slice(0, 20).map(q => <li key={q.id} className="flex items-start justify-between gap-3 rounded-lg bg-white p-3 text-sm"><span><b>{q.subject} · {q.className}</b><br />{q.prompt}<br /><span className="text-xs text-[#53698c]">Correct: {q.correctLetter} · {q.difficulty}{q.topic ? ` · ${q.topic}` : ""}</span></span><button className={ghost} onClick={() => archive.mutate({ schoolId, questionId: q.id })}>Archive</button></li>)}</ul>
        </details>}
      </div>

      <div className="rounded-lg bg-[#f6fbf9] p-4">
        <h4 className="font-semibold text-[#0d4230]">2. Build the mock</h4>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <input aria-label="CBT mock title" className={input} value={title} onChange={e => setTitle(e.target.value)} />
          <label className="grid gap-1 text-xs font-bold">Questions<input aria-label="CBT question count" type="number" min={1} max={100} className={input} value={count} onChange={e => setCount(Number(e.target.value))} /></label>
          <label className="grid gap-1 text-xs font-bold">Minutes<input aria-label="CBT duration" type="number" min={1} max={600} className={input} value={duration} onChange={e => setDuration(Number(e.target.value))} /></label>
        </div>
        <button className={`${btn} mt-3`} disabled={matching < count || createExam.isPending} onClick={() => createExam.mutate({ schoolId, title, subject, className, count, durationMinutes: duration, shuffle: true })}>Create shuffled mock</button>
        {matching < count && <p className={note}>Need {count - matching} more active {subject} questions for {className}.</p>}
        {examId && <p className="mt-2 break-all text-xs">Exam ID: {examId}</p>}
      </div>

      <div className="rounded-lg bg-[#f6fbf9] p-4">
        <h4 className="font-semibold text-[#0d4230]">3. Pupil attempt</h4>
        <div className="mt-3 flex flex-wrap gap-2">
          <input aria-label="CBT pupil ID" className={`${input} max-w-44`} placeholder="Pupil ID" inputMode="numeric" value={studentId} onChange={e => setStudentId(e.target.value)} />
          <button className={btn} disabled={!examId || !studentId || start.isPending || (!!attempt && attempt.status !== "submitted")} onClick={() => start.mutate({ schoolId, examId, studentId: Number(studentId) })}>Start attempt</button>
          <button className={ghost} onClick={() => void resumeAttempt()}>Resume saved attempt</button>
          <button className={ghost} disabled={!examId || analyse.isFetching} onClick={() => void analyse.refetch().then(r => r.data && setAnalysis(r.data))}>Item analysis</button>
        </div>
        {analysis && <div className="mt-3 rounded-md bg-white p-3 text-sm"><p className="font-bold">Hardest questions from {analysis.submittedAttempts} submitted attempts</p>{analysis.hardest.length ? analysis.hardest.map(q => <p key={q.questionId} className="mt-1 text-[#183f7d]">{q.correctRate === null ? "No attempts yet" : `${q.correctRate}% correct`} · {q.prompt}</p>) : <p className={note}>No submitted attempts yet.</p>}</div>}
      </div>

      {attempt && <div className="grid gap-4">
        <div className="sticky top-2 z-10 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#092a1f] p-4 text-white shadow">
          <p className="font-semibold">Answered {Object.keys(answers).length} of {attempt.questions.length}</p>
          <p className={`rounded-full px-3 py-1 font-semibold ${remaining < 60 && attempt.status !== "submitted" ? "bg-[#b91c1c]" : "bg-white/15"}`} aria-live="polite">{attempt.status === "submitted" ? "Submitted" : clock(remaining)}</p>
          <p className="text-xs text-white/70">{savedAt ? `Autosaved ${savedAt}` : "Autosave on"}</p>
        </div>
        {attempt.questions.map((q, qi) => <fieldset key={q.id} disabled={attempt.status === "submitted" || submit.isPending} className="grid gap-2 rounded-lg bg-[#f6fbf9] p-4">
          <legend className="float-left mb-2 font-bold text-[#0d4230]">{qi + 1}. {q.prompt}{q.topic ? <span className="ml-2 text-xs text-[#53698c]">{q.topic}</span> : null}</legend>
          <div className="clear-both grid gap-2">{q.options.map((option, oi) => <label key={oi} className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3 py-2 text-sm ${answers[q.id] === oi ? "border-[#0f5c4f] bg-[#edf7f4] font-bold" : "border-[#dde7e4] bg-white"}`}><input type="radio" name={`cbt-${q.id}`} checked={answers[q.id] === oi} onChange={() => setAnswers(prev => ({ ...prev, [q.id]: oi }))} /><span><b>{String.fromCharCode(65 + oi)}.</b> {option}</span></label>)}</div>
        </fieldset>)}
        {attempt.result ? <p className="rounded-md bg-[#edf7f4] p-4 font-bold text-[#0d4230]" role="status">Result: {attempt.result.correct} of {attempt.result.total} correct ({attempt.result.percentage}%).{attempt.result.expired ? " Submitted after the time limit." : ""}</p>
          : <button className={btn} disabled={submit.isPending} onClick={doSubmit}>{submit.isPending ? "Submitting..." : "Submit answers"}</button>}
      </div>}
    </div>
  </section>;
}
