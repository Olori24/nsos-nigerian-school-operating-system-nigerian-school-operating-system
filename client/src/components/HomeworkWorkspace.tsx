import { trpc } from "@/lib/trpc";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { homeworkUrgency, urgencyLabel } from "../../../shared/homeworkCore";

const input = "min-h-11 w-full min-w-0 rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const btn = "min-h-11 rounded-xl bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const ghost = "min-h-11 rounded-xl border border-[#cfdcd2] bg-white px-4 py-2.5 text-sm font-bold text-[#17382e] disabled:opacity-50";
const note = "mt-1 text-xs leading-5 text-[#68776e]";
const err = (e: { message: string }) => toast.error(e.message);

export function HomeworkWorkspace({ schoolId }: { schoolId: number }) {
  const overview = trpc.nsos.ops.homeworkOverview.useQuery({ schoolId });
  const [classId, setClassId] = useState(0);
  const [subjectId, setSubjectId] = useState(0);
  const [title, setTitle] = useState("");
  const [instructions, setInstructions] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [maxScore, setMaxScore] = useState(10);
  const [openId, setOpenId] = useState<string | null>(null);
  const [marks, setMarks] = useState<Record<string, { score: string; feedback: string }>>({});

  useEffect(() => {
    if (!overview.data) return;
    if (!classId && overview.data.classes[0]) setClassId(overview.data.classes[0].id);
    if (!subjectId && overview.data.subjects[0]) setSubjectId(overview.data.subjects[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overview.data]);

  const refresh = () => { void overview.refetch(); };
  const create = trpc.nsos.ops.createHomework.useMutation({
    onSuccess: r => { toast.success(r.note); setTitle(""); setInstructions(""); refresh(); },
    onError: err,
  });
  const setStatus = trpc.nsos.ops.setHomeworkStatus.useMutation({
    onSuccess: r => { toast.success(`Homework ${r.status}.`); refresh(); },
    onError: err,
  });
  const mark = trpc.nsos.ops.markHomework.useMutation({
    onSuccess: r => { toast.success(r.note); refresh(); },
    onError: err,
  });

  const data = overview.data;
  const submissionsByHomework = useMemo(() => {
    const map = new Map<string, NonNullable<typeof data>["submissions"]>();
    for (const entry of data?.submissions ?? []) {
      const list = map.get(entry.homeworkId) ?? [];
      list.push(entry);
      map.set(entry.homeworkId, list);
    }
    return map;
  }, [data]);

  return (
    <section className="min-w-0 rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6" aria-label="Homework portal">
      <h3 className="font-bold text-[#17382e]">Homework portal</h3>
      <p className={note}>
        Set homework for a class. Pupils submit typed answers in the portal, parents see due work and marks for their linked ward only, and you mark with feedback here. Nothing is sent automatically.
      </p>

      {data && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            ["Open homework", data.summary.open],
            ["Due today", data.summary.dueToday],
            ["Awaiting marking", data.summary.awaitingMarking],
            ["Average mark", data.summary.averagePercent !== null ? `${data.summary.averagePercent}%` : "None yet"],
          ].map(([label, value]) => (
            <div key={String(label)} className="rounded-xl bg-[#f2faf4] px-3.5 py-3">
              <p className="text-lg font-bold text-[#17382e]">{value}</p>
              <p className="text-[11px] text-[#68776e]">{label}</p>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-xs font-bold text-[#40554b]">Class
            <select aria-label="Homework class" className={input} value={classId} onChange={e => setClassId(Number(e.target.value))}>
              {(data?.classes ?? []).map(item => <option key={item.id} value={item.id}>{item.name} ({item.pupils} pupils)</option>)}
            </select>
          </label>
          <label className="grid gap-1 text-xs font-bold text-[#40554b]">Subject
            <select aria-label="Homework subject" className={input} value={subjectId} onChange={e => setSubjectId(Number(e.target.value))}>
              {(data?.subjects ?? []).map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
        </div>
        <input aria-label="Homework title" className={input} placeholder="Title e.g. Fractions worksheet, pages 12 to 14" value={title} onChange={e => setTitle(e.target.value)} />
        <textarea aria-label="Homework instructions" className={`${input} min-h-24 py-3`} placeholder="Instructions pupils and parents will read. Say exactly what to do and how to submit." value={instructions} onChange={e => setInstructions(e.target.value)} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1 text-xs font-bold text-[#40554b]">Due date
            <input aria-label="Homework due date" type="date" className={input} value={dueDate} onChange={e => setDueDate(e.target.value)} />
          </label>
          <label className="grid gap-1 text-xs font-bold text-[#40554b]">Maximum score
            <input aria-label="Homework maximum score" type="number" min={1} max={1000} className={input} value={maxScore} onChange={e => setMaxScore(Number(e.target.value))} />
          </label>
        </div>
        <button
          type="button"
          className={btn}
          disabled={!classId || title.trim().length < 3 || instructions.trim().length < 5 || !dueDate || create.isPending}
          onClick={() => create.mutate({ schoolId, classId, subjectId: subjectId || undefined, title, instructions, dueDate, maxScore })}
        >
          Set homework for class
        </button>
        {!data?.classes.length && <p className={note}>Add a class in Academics first, then set homework here.</p>}
      </div>

      <div className="mt-6 grid gap-3">
        {(data?.homework ?? []).map(item => {
          const urgency = homeworkUrgency(item);
          const own = submissionsByHomework.get(item.id) ?? [];
          const isOpen = openId === item.id;
          return (
            <article key={item.id} className="rounded-2xl border border-[#e2e9e3] bg-[#fbfcfa] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#203c31]">{item.subjectName}: {item.title}</p>
                  <p className="mt-1 text-[11px] leading-5 text-[#718178]">
                    {item.className} · Due {item.dueDate} · {urgencyLabel(urgency)} · Submitted {item.submitted} of {item.classPupils} · Marked {item.marked} · Parent seen {item.parentSeen}
                  </p>
                  <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[#40554b]">{item.instructions}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${urgency === "overdue" ? "bg-[#fdf3f1] text-[#8c352d]" : urgency === "closed" ? "bg-[#eef1ee] text-[#68776e]" : "bg-[#eef6f0] text-[#176145]"}`}>
                  {urgencyLabel(urgency)}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={ghost} onClick={() => setOpenId(isOpen ? null : item.id)}>
                  {isOpen ? "Hide submissions" : `View submissions (${own.filter(entry => entry.answer).length})`}
                </button>
                {item.status === "open" ? (
                  <button type="button" className={ghost} disabled={setStatus.isPending} onClick={() => setStatus.mutate({ schoolId, homeworkId: item.id, status: "closed" })}>Close submissions</button>
                ) : (
                  <button type="button" className={ghost} disabled={setStatus.isPending} onClick={() => setStatus.mutate({ schoolId, homeworkId: item.id, status: "open" })}>Reopen</button>
                )}
                <button type="button" className={ghost} disabled={setStatus.isPending} onClick={() => setStatus.mutate({ schoolId, homeworkId: item.id, status: "archived" })}>Archive</button>
              </div>
              {isOpen && (
                <div className="mt-4 grid gap-3">
                  {own.filter(entry => entry.answer).length ? own.filter(entry => entry.answer).map(entry => {
                    const draft = marks[entry.id] ?? { score: entry.score !== null ? String(entry.score) : "", feedback: entry.feedback ?? "" };
                    return (
                      <div key={entry.id} className="rounded-xl border border-[#e2e9e3] bg-white p-4">
                        <p className="text-xs font-bold text-[#30473b]">
                          {entry.studentName} · {entry.status === "marked" ? `Marked ${entry.score} of ${item.maxScore}` : "Awaiting marking"}{entry.late ? " · Late" : ""}{entry.parentSeenAt ? " · Parent seen" : ""}
                        </p>
                        <p className="mt-2 whitespace-pre-wrap rounded-lg bg-[#f7faf7] p-3 text-xs leading-5 text-[#40554b]">{entry.answer}</p>
                        <div className="mt-3 grid gap-2 sm:grid-cols-[120px_1fr_auto]">
                          <input
                            aria-label={`Score for ${entry.studentName}`}
                            type="number"
                            min={0}
                            max={item.maxScore}
                            className={input}
                            placeholder={`Score / ${item.maxScore}`}
                            value={draft.score}
                            onChange={e => setMarks({ ...marks, [entry.id]: { ...draft, score: e.target.value } })}
                          />
                          <input
                            aria-label={`Feedback for ${entry.studentName}`}
                            className={input}
                            placeholder="Feedback pupil and parent will read"
                            value={draft.feedback}
                            onChange={e => setMarks({ ...marks, [entry.id]: { ...draft, feedback: e.target.value } })}
                          />
                          <button
                            type="button"
                            className={btn}
                            disabled={draft.score === "" || mark.isPending}
                            onClick={() => mark.mutate({ schoolId, submissionId: entry.id, score: Number(draft.score), feedback: draft.feedback || undefined })}
                          >
                            Save mark
                          </button>
                        </div>
                      </div>
                    );
                  }) : <p className={note}>No answers submitted yet. Pupils submit from their portal, parents confirm seen from theirs.</p>}
                </div>
              )}
            </article>
          );
        })}
        {data && !data.homework.length && <p className={note}>No homework set yet. Set the first one above and it appears in pupil and parent portals.</p>}
        {overview.isLoading && <p className={note}>Loading homework.</p>}
      </div>
    </section>
  );
}
