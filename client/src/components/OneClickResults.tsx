import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

const input = "min-h-11 w-full rounded-xl border border-[#e5e0d2] bg-white px-3 text-base font-semibold text-[#0b2350] outline-none focus:border-[#b8860b] dark:border-[#46618f] dark:bg-[#0a1d3d] dark:text-white sm:text-sm";
const btn = "min-h-11 rounded-xl bg-[#0b2350] px-5 py-3 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(11,35,80,.22)] transition hover:bg-[#12315f] disabled:opacity-50 dark:bg-[#f0cd78] dark:text-[#0b2350] dark:hover:bg-[#d8b45a]";
const card = "premium-card rounded-[1.6rem] p-5 sm:p-6";

export function OneClickResults({ schoolId, academics, onDone }: any) {
  const [termId, setTermId] = useState("");
  const [classId, setClassId] = useState("");
  const data = academics?.data ?? academics ?? {};
  const readiness = trpc.nsos.results.readiness.useQuery(
    { schoolId, termId: Number(termId || 0), classId: Number(classId || 0) },
    { enabled: !!termId && !!classId },
  );
  const publish = trpc.nsos.results.publishOneClick.useMutation({
    onSuccess: r => {
      toast.success(`Results published for ${r.className}: ${r.pupilCount} pupils, ${r.enteredScores} scores. Parents can now see them in the portal.`);
      readiness.refetch();
      onDone?.();
    },
    onError: e => toast.error(e.message),
  });
  const r = readiness.data;
  return (
    <section className={card} aria-label="One click results publishing">
      <p className="premium-eyebrow">Absence &amp; Results</p><h3 className="display-face mt-2 text-3xl font-semibold text-[#0b2350] dark:text-white">Publish results in one click</h3><div className="premium-gold-rule mt-3" aria-hidden="true" />
      <p className="mt-1 text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">
        Pick term and class. We check every CA and exam score is entered, show the broadsheet with positions,
        then one click approves and publishes to parent and pupil portals. Missing scores block publishing.
        Published results lock score entry.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <select aria-label="Results term" className={input} value={termId} onChange={e => setTermId(e.target.value)}>
          <option value="">Select term</option>
          {(data.terms ?? []).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <select aria-label="Results class" className={input} value={classId} onChange={e => setClassId(e.target.value)}>
          <option value="">Select class</option>
          {(data.classes ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      {readiness.isLoading && termId && classId ? <p className="mt-4 text-sm font-semibold text-[#4d6076] dark:text-[#c9d5ec]">Checking scores...</p> : null}
      {readiness.error ? <p className="mt-4 text-sm font-bold text-[#8a3324] dark:text-[#fda4af]">{readiness.error.message}</p> : null}
      {r && (
        <div className="mt-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Pupils", r.pupilCount],
              ["Assessments", r.assessmentCount],
              ["Scores entered", `${r.enteredScores}/${r.expectedScores}`],
              ["Status", r.publicationStatus],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-2xl border border-[#e5e0d2] bg-[#fbf8f1] p-3.5 dark:border-[#2c4774] dark:bg-[#12294f]">
                <p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-[#4d6076] dark:text-[#c9d5ec]">{label}</p>
                <p className="mt-1 text-xl font-black text-[#0b2350] dark:text-[#f0cd78]">{value}</p>
              </div>
            ))}
          </div>
          {r.blockers.length ? (
            <div className="mt-4 rounded-2xl border border-[#d8b45a]/60 bg-[#fffaf0] p-4 text-sm font-semibold text-[#5c430f] dark:bg-[#2b2110] dark:text-[#fde68a]">
              {r.blockers.map((b: string) => <p key={b}>{b}</p>)}
              {r.missing.length ? (
                <ul className="mt-2 list-disc pl-5 text-xs">
                  {r.missing.slice(0, 20).map((m: any) => (
                    <li key={`${m.studentId}-${m.assessmentId}`}>{m.name}: {m.subjectName} {m.title} missing</li>
                  ))}
                  {r.missingCount > 20 ? <li>And {r.missingCount - 20} more missing scores.</li> : null}
                </ul>
              ) : null}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-[#0b6b4f]/25 bg-[#dff3e8] p-4 text-sm font-bold text-[#073d2c] dark:bg-[#0e3a2e] dark:text-[#d9fbe8]">
              Ready. Every score is entered for {r.className}. One click publishes to parents and pupils.
            </p>
          )}
          {r.rows.length ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] overflow-hidden rounded-2xl text-left text-sm text-[#0b2350] dark:text-white">
                <thead className="bg-[#0b2350] text-white dark:bg-[#07162f]"><tr><th className="p-2">Position</th><th className="p-2">Pupil</th><th className="p-2">Average</th><th className="p-2">Missing</th><th className="p-2">Remark</th></tr></thead>
                <tbody>
                  {r.rows.map((row: any) => (
                    <tr key={row.studentId} className="border-t border-[#e5e0d2] dark:border-[#2c4774]">
                      <td className="p-2">{row.position ?? "—"}</td>
                      <td className="p-2 font-semibold">{row.name}</td>
                      <td className="p-2">{row.average ?? "—"}%</td>
                      <td className="p-2">{row.missingCount}</td>
                      <td className="p-2 text-xs">{row.remark}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          <button
            className={`${btn} mt-4`}
            disabled={!r.ready || publish.isPending}
            onClick={() => {
              if (window.confirm(`Publish ${r.className} results for ${r.termName} to parent and pupil portals? Score entry will lock.`)) {
                publish.mutate({ schoolId, termId: Number(termId), classId: Number(classId) });
              }
            }}
          >
            {r.alreadyPublished ? "Already published" : publish.isPending ? "Publishing..." : "Publish results in one click"}
          </button>
        </div>
      )}
    </section>
  );
}
