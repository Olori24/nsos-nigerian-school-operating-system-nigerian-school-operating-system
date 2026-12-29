import { trpc } from "@/lib/trpc";
import { useMemo, useState } from "react";
import { BookOpenCheck, CheckCircle2, Copy, Download } from "@/components/icons";
import { toast } from "sonner";
import { buildFamilyHomework, urgencyLabel } from "../../../shared/homeworkCore";

const err = (e: { message: string }) => toast.error(e.message);

export function FamilyHomework({
  schoolId,
  role,
  data,
  onChanged,
}: {
  schoolId: number;
  role: "parent" | "student";
  data?: any;
  onChanged?: () => void;
}) {
  const children = useMemo(() => buildFamilyHomework(data), [data]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const child = children.find(item => item.studentId === selectedId) ?? children[0];

  const submit = trpc.nsos.portal.submitHomework.useMutation({
    onSuccess: r => { toast.success(r.note); onChanged?.(); },
    onError: err,
  });
  const acknowledge = trpc.nsos.portal.acknowledgeHomework.useMutation({
    onSuccess: r => { toast.success(r.note); onChanged?.(); },
    onError: err,
  });

  if (!child) return null;

  const copySummary = async () => {
    try {
      await navigator.clipboard.writeText(child.summaryText);
      toast.success("Homework summary copied.");
    } catch {
      toast.error("Copy is not available on this device. Use download instead.");
    }
  };
  const downloadSummary = () => {
    const blob = new Blob([`${child.summaryText}\n`], { type: "text/plain" });
    const href = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = `${child.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-homework.txt`;
    anchor.click();
    URL.revokeObjectURL(href);
    toast.success("Homework summary downloaded.");
  };

  return (
    <section className="overflow-hidden rounded-[1.4rem] border border-[#dce7df] bg-white shadow-[0_10px_28px_rgba(25,58,42,.04)]" aria-labelledby="family-homework-title">
      <div className="bg-[#0b3d33] px-5 py-6 text-white sm:px-7">
        <p className="mono text-[10px] font-semibold uppercase tracking-[.16em] text-[#a6d7b5]">Homework portal</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="family-homework-title" className="display-face text-[30px] font-semibold leading-none tracking-[-.04em]">
              {child.dueCount ? `${child.dueCount} homework to do` : "Homework clear"}
            </h2>
            <p className="mt-2 text-xs text-white/70">
              {child.name}{child.className ? ` · ${child.className}` : ""}
              {child.overdueCount ? ` · ${child.overdueCount} overdue` : ""}
              {child.markedCount ? ` · ${child.markedCount} marked` : ""}
            </p>
          </div>
          <BookOpenCheck className="h-9 w-9 text-[#a6d7b5]" aria-hidden="true" />
        </div>
        {children.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2" role="tablist" aria-label="Choose child homework">
            {children.map(item => (
              <button
                key={item.studentId}
                type="button"
                role="tab"
                aria-selected={item.studentId === child.studentId}
                onClick={() => setSelectedId(item.studentId)}
                className={`rounded-full px-3.5 py-2 text-xs font-bold transition active:scale-[.97] ${item.studentId === child.studentId ? "bg-white text-[#0b3d33]" : "bg-white/10 text-white hover:bg-white/20"}`}
              >
                {item.name}{item.dueCount ? ` (${item.dueCount})` : ""}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-3 px-5 py-5 sm:px-7">
        {child.items.length ? child.items.map(item => {
          const answerKey = `${child.studentId}:${item.homework.id}`; const answer = answers[answerKey] ?? item.submission?.answer ?? "";
          const canSubmit = role === "student" && item.homework.status === "open" && item.submission?.status !== "marked";
          return (
            <article key={item.homework.id} className="rounded-2xl border border-[#e2e9e3] bg-[#fbfcfa] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#203c31]">{item.homework.subjectName}: {item.homework.title}</p>
                  <p className="mt-1 text-[11px] text-[#718178]">
                    Due {item.homework.dueDate} · {urgencyLabel(item.urgency)} · Maximum score {item.homework.maxScore}
                    {item.homework.teacherName ? ` · Set by ${item.homework.teacherName}` : ""}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${item.submission?.status === "marked" ? "bg-[#eef6f0] text-[#176145]" : item.urgency === "overdue" && !item.submission?.answer ? "bg-[#fdf3f1] text-[#8c352d]" : "bg-[#fdf8ea] text-[#7a5a10]"}`}>
                  {item.stateLabel}
                </span>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-xs leading-5 text-[#40554b]">{item.homework.instructions}</p>

              {item.submission?.status === "marked" && (
                <div className="mt-3 rounded-xl bg-[#f2faf4] px-3.5 py-3 text-xs leading-5 text-[#176145]">
                  <p className="font-bold">Score {item.submission.score} of {item.homework.maxScore}{item.submission.late ? ", submitted late" : ""}.</p>
                  {item.submission.feedback && <p className="mt-1">Teacher feedback: {item.submission.feedback}</p>}
                </div>
              )}
              {item.submission?.answer && role === "parent" && (
                <p className="mt-3 whitespace-pre-wrap rounded-xl bg-white p-3 text-xs leading-5 text-[#40554b]">{item.submission.answer}</p>
              )}

              {canSubmit && (
                <div className="mt-3 grid gap-2">
                  <textarea
                    aria-label={`Answer for ${item.homework.title}`}
                    className="min-h-28 w-full min-w-0 rounded-xl border border-[#dfe5df] bg-white px-3 py-3 text-base sm:text-sm"
                    placeholder="Write your answer here. You can update it until your teacher marks it."
                    value={answer}
                    onChange={e => setAnswers({ ...answers, [answerKey]: e.target.value })}
                  />
                  <button
                    type="button"
                    disabled={answer.trim().length < 2 || submit.isPending}
                    onClick={() => submit.mutate({ schoolId, homeworkId: item.homework.id, studentId: child.studentId, answer })}
                    className="min-h-11 rounded-xl bg-[#0f5c4f] px-4 text-sm font-bold text-white transition hover:bg-[#0c4e43] active:scale-[.97] disabled:opacity-50"
                  >
                    {item.submission?.answer ? "Update answer" : "Submit homework"}
                  </button>
                </div>
              )}
              {role === "student" && item.submission?.status === "marked" && (
                <p className="mt-3 flex items-center gap-2 text-xs font-bold text-[#176145]"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Marked. Speak with your teacher if you want to improve it.</p>
              )}
              {role === "parent" && (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  {item.submission?.parentSeenAt ? (
                    <p className="flex items-center gap-2 text-xs font-bold text-[#176145]"><CheckCircle2 className="h-4 w-4" aria-hidden="true" /> You confirmed this homework seen.</p>
                  ) : (
                    <button
                      type="button"
                      disabled={acknowledge.isPending}
                      onClick={() => acknowledge.mutate({ schoolId, homeworkId: item.homework.id, studentId: child.studentId })}
                      className="min-h-11 rounded-xl border border-[#cfdcd2] bg-white px-4 text-xs font-bold text-[#17382e] transition hover:bg-[#f5f7f4] active:scale-[.97] disabled:opacity-50"
                    >
                      Confirm homework seen
                    </button>
                  )}
                  {!item.submission?.answer && <p className="text-[11px] text-[#718178]">Your ward submits the answer from the pupil portal.</p>}
                </div>
              )}
            </article>
          );
        }) : (
          <p className="text-xs leading-5 text-[#718178]">No homework shared yet. When the teacher sets homework for this class, it appears here with the due date, instructions and mark.</p>
        )}

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={copySummary} className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#0f5c4f] px-4 text-xs font-bold text-white transition hover:bg-[#0c4e43] active:scale-[.97]"><Copy className="h-3.5 w-3.5" aria-hidden="true" /> Copy homework summary</button>
          <button type="button" onClick={downloadSummary} className="inline-flex h-10 items-center gap-2 rounded-xl border border-[#dce4dc] px-4 text-xs font-bold text-[#527064] transition hover:bg-[#f5f7f4] active:scale-[.97]"><Download className="h-3.5 w-3.5" aria-hidden="true" /> Download</button>
        </div>
        <p className="text-[10px] leading-5 text-[#87938c]">Only linked ward homework is shown. Marks appear here after the teacher saves them.</p>
      </div>
    </section>
  );
}
