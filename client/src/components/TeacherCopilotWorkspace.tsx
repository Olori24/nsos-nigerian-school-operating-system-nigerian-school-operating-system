import { trpc } from "@/lib/trpc";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

const input = "min-h-11 w-full min-w-0 rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const btn = "min-h-11 rounded-xl bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const ghost = "min-h-11 rounded-xl border border-[#cfdcd2] bg-white px-4 py-2.5 text-sm font-bold text-[#17382e] disabled:opacity-50";
const note = "mt-1 text-xs leading-5 text-[#68776e]";
const err = (e: { message: string }) => toast.error(e.message);
type Tab = "lesson" | "scheme" | "comments";

export function TeacherCopilotWorkspace({ schoolId }: { schoolId: number }) {
  const overview = trpc.nsos.ops.teacherCopilotOverview.useQuery({ schoolId });
  const [tab, setTab] = useState<Tab>("lesson");
  const [classId, setClassId] = useState(0);
  const [subjectId, setSubjectId] = useState(0);
  const [termId, setTermId] = useState(0);
  const [teacherId, setTeacherId] = useState(0);
  const [weekNo, setWeekNo] = useState(1);
  const [duration, setDuration] = useState(40);
  const [topic, setTopic] = useState("");
  const [topics, setTopics] = useState("");
  const [body, setBody] = useState("");
  const [title, setTitle] = useState("");
  const [evidence, setEvidence] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [reviewed, setReviewed] = useState(false);
  const [savedNote, setSavedNote] = useState("");

  useEffect(() => {
    if (!overview.data) return;
    if (!classId && overview.data.classes[0]) setClassId(overview.data.classes[0].id);
    if (!subjectId && overview.data.subjects[0]) setSubjectId(overview.data.subjects[0].id);
    if (!termId) {
      const current = overview.data.terms.find(t => t.isCurrent) ?? overview.data.terms[0];
      if (current) setTermId(current.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overview.data]);

  const className = useMemo(() => overview.data?.classes.find(c => c.id === classId)?.name ?? "Class", [overview.data, classId]);
  const subjectName = useMemo(() => overview.data?.subjects.find(s => s.id === subjectId)?.name ?? "Subject", [overview.data, subjectId]);
  const schemeWeeks = useMemo(
    () => (overview.data?.schemeCombos ?? []).filter(c => c.classId === classId && c.subjectId === subjectId && (!termId || c.termId === termId)).reduce((a, c) => a + c.rowCount, 0),
    [overview.data, classId, subjectId, termId],
  );

  const showDraft = (nextTitle: string, nextBody: string, nextEvidence: string[], nextWarnings: string[]) => {
    setTitle(nextTitle); setBody(nextBody); setEvidence(nextEvidence); setWarnings(nextWarnings);
    setReviewed(false); setSavedNote("");
    toast.success("Draft ready. Edit it, tick reviewed, then approve and save.");
  };
  const lesson = trpc.nsos.ops.teacherCopilotLesson.useMutation({
    onSuccess: r => showDraft(`Lesson note: ${subjectName}, ${className}, Week ${weekNo}, ${r.draft.topic}`, r.draft.body, r.draft.evidence, r.draft.warnings),
    onError: err,
  });
  const scheme = trpc.nsos.ops.teacherCopilotScheme.useMutation({
    onSuccess: r => showDraft(`Scheme draft: ${subjectName}, ${className}`, r.draft.body, r.draft.evidence, r.draft.warnings),
    onError: err,
  });
  const comments = trpc.nsos.ops.teacherCopilotComments.useMutation({
    onSuccess: r => showDraft(`Report comments: ${className}`, r.body, [
      `${r.summary.pupils} pupils, ${r.summary.assessed} assessed, ${r.summary.missingScores} missing scores`,
      `Class average ${r.summary.classAverage === null ? "no scores yet" : `${r.summary.classAverage}%`}`,
      `${r.summary.needingSupport} pupils below 50%, ${r.summary.stretch} at 80% and above`,
    ], r.summary.missingScores ? [`${r.summary.missingScores} pupils have no assessed scores. Their comments say so plainly. Enter scores before publishing remarks.`] : []),
    onError: err,
  });
  const save = trpc.nsos.ops.saveTeacherCopilot.useMutation({
    onSuccess: r => { setSavedNote(r.note); toast.success("Approved draft saved."); void overview.refetch(); },
    onError: err,
  });

  const generate = () => {
    if (!classId) return toast.error("Add a class first, then come back.");
    if (tab === "lesson") {
      if (!subjectId) return toast.error("Add a subject first, then come back.");
      lesson.mutate({ schoolId, classId, subjectId, termId: termId || undefined, weekNo, topic: topic.trim() || undefined, durationMinutes: duration });
    } else if (tab === "scheme") {
      if (!subjectId) return toast.error("Add a subject first, then come back.");
      scheme.mutate({ schoolId, classId, subjectId, termId: termId || undefined, topics: topics.split("\n").map(t => t.trim()).filter(Boolean), startWeek: weekNo });
    } else {
      comments.mutate({ schoolId, classId, subjectId: subjectId || undefined, termId: termId || undefined });
    }
  };
  const generating = lesson.isPending || scheme.isPending || comments.isPending;
  const download = () => {
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 80) || "teacher-copilot-draft"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return <section className="min-w-0 overflow-hidden rounded-[1.2rem] border border-[#e0e5df] bg-white shadow-sm" aria-label="Teacher Copilot">
    <div className="bg-[#10231d] p-5 text-white sm:p-6">
      <p className="text-xs font-black uppercase tracking-[0.18em] text-[#d8b45a]">Phase 2 Teacher Copilot</p>
      <h3 className="mt-1 text-2xl font-black">Lesson notes, scheme and report comments in minutes</h3>
      <p className="mt-1 max-w-2xl text-sm leading-6 text-white/75">
        Built from your scheme of work, class scores and attendance already in School OS. Deterministic templates, no AI model and no cost.
        It invents no pupil facts, and nothing is saved, published or sent until the teacher edits and approves the draft.
      </p>
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        {[["Classes", overview.data?.classes.length ?? 0], ["Subjects", overview.data?.subjects.length ?? 0], ["Scheme rows here", schemeWeeks]].map(([label, value]) => (
          <div key={label} className="rounded-xl bg-white/10 p-3"><p className="text-xl font-black">{value}</p><p className="text-[11px] font-bold uppercase tracking-wide text-white/65">{label}</p></div>
        ))}
      </div>
    </div>

    <div className="grid gap-5 p-5 sm:p-6">
      {overview.isLoading && <p className="text-sm text-[#68776e]">Loading your classes and subjects...</p>}
      {overview.data && (!overview.data.classes.length || !overview.data.subjects.length) && (
        <p className="rounded-xl bg-[#fff8e6] p-4 text-sm text-[#7a5b00]">Add at least one class and one subject in Academics first. The copilot then uses your real scheme, scores and attendance.</p>
      )}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Copilot draft type">
        {([["lesson", "Lesson note"], ["scheme", "Scheme draft"], ["comments", "Report comments"]] as [Tab, string][]).map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} className={tab === key ? btn : ghost} onClick={() => { setTab(key); setBody(""); setReviewed(false); setSavedNote(""); }}>{label}</button>
        ))}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1 text-sm font-bold">Class
          <select aria-label="Copilot class" className={input} value={classId} onChange={e => setClassId(Number(e.target.value))}>
            <option value={0}>Select class</option>
            {(overview.data?.classes ?? []).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-bold">Subject{tab === "comments" ? " (optional, blank means all subjects)" : ""}
          <select aria-label="Copilot subject" className={input} value={subjectId} onChange={e => setSubjectId(Number(e.target.value))}>
            <option value={0}>{tab === "comments" ? "All subjects" : "Select subject"}</option>
            {(overview.data?.subjects ?? []).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-bold">Term
          <select aria-label="Copilot term" className={input} value={termId} onChange={e => setTermId(Number(e.target.value))}>
            <option value={0}>Any term</option>
            {(overview.data?.terms ?? []).map(t => <option key={t.id} value={t.id}>{t.name}{t.isCurrent ? " (current)" : ""}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-bold">Teacher (for lesson plan record)
          <select aria-label="Copilot teacher" className={input} value={teacherId} onChange={e => setTeacherId(Number(e.target.value))}>
            <option value={0}>Select teacher</option>
            {(overview.data?.teachers ?? []).map(t => <option key={t.id} value={t.id}>{t.name}, {t.jobTitle}</option>)}
          </select>
        </label>
      </div>

      {tab === "lesson" && <div className="grid gap-3 rounded-2xl bg-[#f7faf7] p-4">
        <p className="text-sm font-bold text-[#17382e]">Pick the week. If your scheme has that week, the topic, objectives and materials come from it.</p>
        <div className="grid gap-3 sm:grid-cols-3">
          <label className="grid gap-1 text-xs font-bold">Week<input aria-label="Copilot week" type="number" min={1} max={20} className={input} value={weekNo} onChange={e => setWeekNo(Number(e.target.value))} /></label>
          <label className="grid gap-1 text-xs font-bold">Minutes<input aria-label="Copilot duration" type="number" min={20} max={120} className={input} value={duration} onChange={e => setDuration(Number(e.target.value))} /></label>
          <label className="grid gap-1 text-xs font-bold">Topic override (optional)<input aria-label="Copilot topic" className={input} value={topic} onChange={e => setTopic(e.target.value)} placeholder="Leave blank to use scheme" /></label>
        </div>
      </div>}

      {tab === "scheme" && <div className="grid gap-3 rounded-2xl bg-[#f7faf7] p-4">
        <p className="text-sm font-bold text-[#17382e]">Type your topics, one per line, in teaching order. Leave blank to clean up the scheme already in School OS. The copilot will not invent your curriculum.</p>
        <textarea aria-label="Copilot scheme topics" className={`${input} min-h-32 py-3`} value={topics} onChange={e => setTopics(e.target.value)} placeholder={"Fractions\nDecimals\nPercentages\nRatio and proportion"} />
        <label className="grid max-w-40 gap-1 text-xs font-bold">Start week<input aria-label="Copilot start week" type="number" min={1} max={20} className={input} value={weekNo} onChange={e => setWeekNo(Number(e.target.value))} /></label>
      </div>}

      {tab === "comments" && <p className="rounded-2xl bg-[#f7faf7] p-4 text-sm leading-6 text-[#40554b]">
        One comment per enrolled pupil, from assessed scores and attendance only. Pupils with no scores get a plain no-scores comment, never an invented remark.
        Choose a subject for subject comments, or leave All subjects for a general class comment with strongest and weakest subject.
      </p>}

      <button className={btn} disabled={generating || !classId} onClick={generate}>
        {generating ? "Building draft from class data..." : tab === "lesson" ? "Build lesson note draft" : tab === "scheme" ? "Build scheme draft" : "Build report comments"}
      </button>

      {!!evidence.length && <div className="rounded-2xl bg-[#eef6f0] p-4 text-sm">
        <p className="font-black text-[#17382e]">Evidence used</p>
        {evidence.map(e => <p key={e} className="mt-1 text-[#40554b]">- {e}</p>)}
        {warnings.map(w => <p key={w} className="mt-1 font-semibold text-[#9a3412]">Gap: {w}</p>)}
      </div>}

      {body && <div className="grid gap-3">
        <label className="grid gap-1 text-sm font-bold">Draft title<input aria-label="Copilot draft title" className={input} value={title} onChange={e => setTitle(e.target.value)} /></label>
        <label className="grid gap-1 text-sm font-bold">Edit the draft. This exact text is what gets saved.
          <textarea aria-label="Copilot draft body" className={`${input} min-h-96 py-3 font-mono text-[13px] leading-6`} value={body} onChange={e => { setBody(e.target.value); setReviewed(false); }} />
        </label>
        <p className={note}>{body.length.toLocaleString()} characters. Save limit is 20,000 characters per record. For a very large class, download the text or split the comments.</p>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-xl bg-[#f7faf7] px-4 text-sm font-bold text-[#17382e]">
          <input type="checkbox" checked={reviewed} onChange={e => setReviewed(e.target.checked)} />
          I am the teacher. I have read and edited this draft and I approve it.
        </label>
        <div className="flex flex-wrap gap-2">
          <button className={btn} disabled={!reviewed || save.isPending || body.trim().length < 40} onClick={() => save.mutate({
            schoolId, kind: tab, title: title.trim() || "Teacher Copilot draft", body,
            classId, subjectId: subjectId || undefined, termId: termId || undefined,
            weekNo: tab === "lesson" ? weekNo : undefined, teacherId: teacherId || undefined,
            topic: tab === "lesson" ? (topic.trim() || undefined) : undefined,
          })}>{save.isPending ? "Saving..." : "Approve and save draft"}</button>
          <button className={ghost} onClick={() => void navigator.clipboard.writeText(body).then(() => toast.success("Draft copied."))}>Copy draft</button>
          <button className={ghost} onClick={download}>Download text</button>
        </div>
        {savedNote && <p className="rounded-xl bg-[#eef6f0] p-4 text-sm font-semibold text-[#17382e]" role="status">{savedNote}</p>}
      </div>}

      {!!overview.data?.savedDrafts.length && <details>
        <summary className="cursor-pointer text-sm font-bold text-[#0f5c4f]">Saved approved drafts ({overview.data.savedDrafts.length})</summary>
        <ul className="mt-2 grid gap-2">
          {overview.data.savedDrafts.map(d => <li key={d.recordId} className="rounded-lg bg-[#f7faf7] p-3 text-sm"><b>{String(d.title)}</b><br /><span className="text-xs text-[#68776e]">{String(d.kind)} · {String(d.status)} · {new Date(d.updatedAt).toLocaleString()}</span></li>)}
        </ul>
      </details>}
    </div>
  </section>;
}
