import { trpc } from "@/lib/trpc";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { AFFECTIVE_TRAITS, PSYCHOMOTOR_TRAITS, TRAIT_SCALE } from "../../../shared/traitsCore";

const input = "min-h-11 w-full rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const label = "grid gap-1.5 text-xs font-semibold text-[#43534c]";

function RatingRow({ name, value, onChange }: { name: string; value?: number; onChange: (value: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-[#eef2ee] py-2 last:border-0">
      <span className="text-sm font-semibold text-[#24372f]">{name}</span>
      <div className="flex gap-1" role="radiogroup" aria-label={`${name} rating`}>
        {TRAIT_SCALE.map(item => (
          <button
            key={item.value}
            type="button"
            role="radio"
            aria-checked={value === item.value}
            aria-label={`${name}: ${item.value}, ${item.label}`}
            title={`${item.value} ${item.label}`}
            onClick={() => onChange(item.value)}
            className={`min-h-11 min-w-11 rounded-full text-sm font-bold ${value === item.value ? "bg-[#0f5c4f] text-white" : "bg-[#f1f4f0] text-[#43534c]"}`}
          >
            {item.value}
          </button>
        ))}
      </div>
    </div>
  );
}

export function TraitsWorkspace({ schoolId, terms, classes }: { schoolId: number; terms: any[]; classes: any[] }) {
  const [termId, setTermId] = useState("");
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [affective, setAffective] = useState<Record<string, number>>({});
  const [psychomotor, setPsychomotor] = useState<Record<string, number>>({});
  const [teacherNote, setTeacherNote] = useState("");
  const utils = trpc.useUtils();

  const overview = trpc.nsos.ops.traitsOverview.useQuery(
    { schoolId, termId: Number(termId || 0), classId: classId ? Number(classId) : undefined },
    { enabled: !!termId },
  );
  const save = trpc.nsos.ops.saveTraits.useMutation({
    onSuccess: async result => {
      toast.success(result.note);
      await utils.nsos.ops.traitsOverview.invalidate();
      await utils.nsos.results.reportCard.invalidate();
      await utils.nsos.results.reportCardBatch.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const pupils = overview.data?.pupils ?? [];
  const records = useMemo(() => new Map((overview.data?.records ?? []).map((r: any) => [r.studentId, r])), [overview.data]);
  const summary = overview.data?.summary;
  const assessed = Object.keys(affective).length + Object.keys(psychomotor).length;
  const total = AFFECTIVE_TRAITS.length + PSYCHOMOTOR_TRAITS.length;

  useEffect(() => {
    const record = studentId ? records.get(Number(studentId)) : null;
    setAffective(record?.affective ?? {});
    setPsychomotor(record?.psychomotor ?? {});
    setTeacherNote(record?.teacherNote ?? "");
  }, [studentId, records]);

  return (
    <section className="rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6" aria-label="Affective and psychomotor traits">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#17382e]">Affective and psychomotor traits</h3>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-[#68776e]">
            Rate character and practical skills from 1 to 5 for each pupil. Saved traits print on the report card.
            Unrated traits print as not assessed. Nothing is guessed and nothing sends automatically.
          </p>
        </div>
        {summary ? (
          <div className="rounded-xl bg-[#eef6f0] px-4 py-3 text-sm font-bold text-[#24493a]">
            {summary.complete} of {summary.pupils} complete ({summary.completionRate}%)
          </div>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <label className={label}>Term
          <select aria-label="Traits term" className={input} value={termId} onChange={e => { setTermId(e.target.value); setStudentId(""); }}>
            <option value="">Select term</option>
            {terms.map((term: any) => <option key={term.id} value={term.id}>{term.name}</option>)}
          </select>
        </label>
        <label className={label}>Class
          <select aria-label="Traits class" className={input} value={classId} onChange={e => { setClassId(e.target.value); setStudentId(""); }}>
            <option value="">All classes</option>
            {classes.map((item: any) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className={label}>Pupil
          <select aria-label="Traits pupil" className={input} value={studentId} disabled={!termId || overview.isLoading} onChange={e => setStudentId(e.target.value)}>
            <option value="">{termId ? "Select pupil" : "Select term first"}</option>
            {pupils.map((pupil: any) => {
              const record = records.get(pupil.id);
              const state = !record ? "not rated" : record.status === "complete" ? "complete" : `${record.assessedCount} of ${record.totalTraits}`;
              return <option key={pupil.id} value={pupil.id}>{pupil.name} ({pupil.admissionNo}) · {state}</option>;
            })}
          </select>
        </label>
      </div>

      {overview.error ? <p className="mt-4 rounded-xl bg-[#fff1e8] p-3 text-sm text-[#7a3b12]">{overview.error.message}</p> : null}
      {termId && !overview.isLoading && !pupils.length ? (
        <p className="mt-4 rounded-xl bg-[#f7faf7] p-4 text-sm text-[#68776e]">No pupils are enrolled for this term{classId ? " in this class" : ""} yet. Enrol pupils first, then rate traits here.</p>
      ) : null}
      {summary && pupils.length ? (
        <p className="mt-3 text-xs font-semibold text-[#68776e]">
          {summary.complete} complete · {summary.incomplete} partly rated · {summary.missing} not rated.
          Scale: 5 Excellent, 4 Very good, 3 Good, 2 Fair, 1 Needs support.
        </p>
      ) : null}

      {studentId ? (
        <>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-[#e0e5df] bg-[#fbfcfa] p-4">
              <h4 className="text-sm font-bold text-[#17382e]">Affective traits</h4>
              <p className="mt-1 text-xs text-[#68776e]">Character, conduct and attitude in school.</p>
              <div className="mt-2">
                {AFFECTIVE_TRAITS.map(trait => (
                  <RatingRow key={trait.key} name={trait.label} value={affective[trait.key]} onChange={value => setAffective(current => ({ ...current, [trait.key]: value }))} />
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-[#e0e5df] bg-[#fbfcfa] p-4">
              <h4 className="text-sm font-bold text-[#17382e]">Psychomotor traits</h4>
              <p className="mt-1 text-xs text-[#68776e]">Practical, physical and creative skills.</p>
              <div className="mt-2">
                {PSYCHOMOTOR_TRAITS.map(trait => (
                  <RatingRow key={trait.key} name={trait.label} value={psychomotor[trait.key]} onChange={value => setPsychomotor(current => ({ ...current, [trait.key]: value }))} />
                ))}
              </div>
            </div>
          </div>
          <label className={`${label} mt-4`}>Teacher note on traits (optional)
            <textarea aria-label="Teacher note on traits" className={`${input} min-h-20 py-3`} maxLength={500} value={teacherNote}
              placeholder="Short honest note for the report card, for example: Helpful in class and improving in handwriting."
              onChange={e => setTeacherNote(e.target.value)} />
          </label>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              className="min-h-11 rounded-xl bg-[#0f5c4f] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
              disabled={save.isPending || assessed === 0}
              onClick={() => save.mutate({ schoolId, studentId: Number(studentId), termId: Number(termId), affective, psychomotor, teacherNote: teacherNote.trim() || undefined })}
            >
              {save.isPending ? "Saving traits..." : assessed === total ? "Save complete traits" : `Save ${assessed} of ${total} traits`}
            </button>
            <span className="text-xs font-semibold text-[#68776e]">
              {assessed === total ? "All traits rated. Ready for the report card." : `${total - assessed} traits still unrated. You can save now and finish later.`}
            </span>
          </div>
        </>
      ) : termId && pupils.length ? (
        <p className="mt-4 rounded-xl bg-[#f7faf7] p-4 text-sm text-[#68776e]">Select a pupil to rate affective and psychomotor traits. Pupils already rated show complete or partly rated in the list.</p>
      ) : null}
    </section>
  );
}
