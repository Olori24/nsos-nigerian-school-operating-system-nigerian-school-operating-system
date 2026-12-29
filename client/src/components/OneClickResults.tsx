import { trpc } from "@/lib/trpc";
import { useState } from "react";
import { toast } from "sonner";

const input = "min-h-11 w-full rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const btn = "min-h-11 rounded-xl bg-[#0f5c4f] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const card = "rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6";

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
      <h3 className="font-bold text-[#17382e]">Publish results in one click</h3>
      <p className="mt-1 text-xs leading-5 text-[#68776e]">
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
      {readiness.isLoading && termId && classId ? <p className="mt-4 text-sm text-[#68776e]">Checking scores...</p> : null}
      {readiness.error ? <p className="mt-4 text-sm text-[#a13e38]">{readiness.error.message}</p> : null}
      {r && (
        <div className="mt-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Pupils", r.pupilCount],
              ["Assessments", r.assessmentCount],
              ["Scores entered", `${r.enteredScores}/${r.expectedScores}`],
              ["Status", r.publicationStatus],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-xl bg-[#f7faf7] p-3">
                <p className="text-[10px] font-bold uppercase tracking-wide text-[#68776e]">{label}</p>
                <p className="mt-1 text-lg font-bold text-[#17382e]">{value}</p>
              </div>
            ))}
          </div>
          {r.blockers.length ? (
            <div className="mt-4 rounded-xl bg-[#fff1e8] p-3 text-sm text-[#7a3b12]">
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
            <p className="mt-4 rounded-xl bg-[#eef6f0] p-3 text-sm text-[#24493a]">
              Ready. Every score is entered for {r.className}. One click publishes to parents and pupils.
            </p>
          )}
          {r.rows.length ? (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead><tr><th className="p-2">Position</th><th className="p-2">Pupil</th><th className="p-2">Average</th><th className="p-2">Missing</th><th className="p-2">Remark</th></tr></thead>
                <tbody>
                  {r.rows.map((row: any) => (
                    <tr key={row.studentId} className="border-t">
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
