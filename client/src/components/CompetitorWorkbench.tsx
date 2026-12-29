import { trpc } from "@/lib/trpc";
import { parseMigrationFile, type GridResult } from "@/lib/migrationGrid";
import { useState } from "react";
import { toast } from "sonner";
import { queueAttendanceBatch } from "@/lib/offlineQueue";

const input = "min-h-11 w-full rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const btn = "min-h-11 rounded-xl bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const card = "rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6";

export function MorningIntelligence({ schoolId }: { schoolId: number }) {
  const q = trpc.nsos.trust.morning.useQuery({ schoolId });
  if (!q.data) return null;
  return <section className={card} aria-label="Proprietor morning intelligence">
    <h3 className="text-base font-bold text-[#17382e]">Morning decision list</h3>
    <p className="mt-1 text-xs text-[#68776e]">Collection {q.data.collectionRate}% of invoiced. Absent today {q.data.absentToday}. Parent queue {q.data.parentQueueOpen}. Admissions conversion {q.data.funnel.conversionToEnrolled}%.</p>
    <ul className="mt-4 grid gap-2">{q.data.decisions.length ? q.data.decisions.map((d, i) => <li key={i} className={`rounded-xl p-3 text-sm ${d.priority === "high" ? "bg-[#fff1e8] text-[#7a3b12]" : "bg-[#eef6f0] text-[#24493a]"}`}>{d.text}</li>) : <li className="text-sm text-[#68776e]">No urgent decision from current records.</li>}</ul>
  </section>;
}

export function BulkAttendanceGrid({ schoolId, students, academics, onDone }: any) {
  const [classId, setClassId] = useState(""); const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [marks, setMarks] = useState<Record<number, string>>({});
  const saveOffline = (payload: any) => { const outcome = queueAttendanceBatch(payload); toast.success(outcome === "conflict_flagged" ? "Register saved on this device. It was captured twice, choose which stands in Offline sync before sending." : "No connection. Register saved on this device and will sync when you are back online."); onDone?.(); };
  const mut = trpc.nsos.attendance.bulkRecord.useMutation({ onSuccess: r => { toast.success(`Attendance saved for ${r.count} pupils. Absence queue ${r.absenceQueue.length}.`); onDone?.(); }, onError: (e, variables) => { if (typeof navigator !== "undefined" && !navigator.onLine) saveOffline(variables); else toast.error(e.message); } });
  const list = students?.data ?? students ?? [];
  return <section className={card}><h3 className="font-bold">Class attendance grid</h3><p className="text-xs text-[#68776e]">Mark all present, then change exceptions. Absent pupils enter a manual parent contact queue. No message is sent automatically.</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-2"><select aria-label="Class" className={input} value={classId} onChange={e => setClassId(e.target.value)}><option value="">Select class</option>{(academics?.data?.classes ?? academics?.classes ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><input aria-label="Date" type="date" className={input} value={date} onChange={e => setDate(e.target.value)} /></div>
    <div className="mt-4 grid max-h-80 gap-2 overflow-auto">{list.slice(0, 100).map((s: any) => <label key={s.id} className="flex items-center justify-between gap-3 rounded-lg bg-[#f7faf7] p-2 text-sm"><span>{s.firstName} {s.lastName}</span><select aria-label={`Attendance ${s.firstName}`} className="min-h-11 rounded-lg border px-2" value={marks[s.id] ?? "present"} onChange={e => setMarks({ ...marks, [s.id]: e.target.value })}><option value="present">Present</option><option value="late">Late</option><option value="absent">Absent</option><option value="excused">Excused</option></select></label>)}</div>
    <button className={`${btn} mt-4`} disabled={!classId || !list.length || mut.isPending} onClick={() => { const payload = { schoolId, classId: Number(classId), attendanceDate: date, rows: list.slice(0, 100).map((s: any) => ({ studentId: s.id, status: (marks[s.id] ?? "present") as any })) }; if (typeof navigator !== "undefined" && !navigator.onLine) saveOffline(payload); else mut.mutate(payload); }}>Save class register</button></section>;
}

export function BroadsheetPanel({ schoolId, academics }: any) {
  const [termId, setTermId] = useState(""); const [classId, setClassId] = useState("");
  const q = trpc.nsos.results.broadsheet.useQuery({ schoolId, termId: Number(termId || 0), classId: Number(classId || 0) }, { enabled: !!termId && !!classId });
  const data = academics?.data ?? academics ?? {};
  return <section className={card}><h3 className="font-bold">Class broadsheet</h3><p className="text-xs text-[#68776e]">Weighted subject totals, class position and remarks. Published results lock score entry.</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-2"><select aria-label="Term" className={input} value={termId} onChange={e => setTermId(e.target.value)}><option value="">Select term</option>{(data.terms ?? []).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}</select><select aria-label="Broadsheet class" className={input} value={classId} onChange={e => setClassId(e.target.value)}><option value="">Select class</option>{(data.classes ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
    {q.data && <div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr><th className="p-2">Position</th><th className="p-2">Pupil</th><th className="p-2">Average</th><th className="p-2">Remark</th></tr></thead><tbody>{q.data.rows.map((r: any) => <tr key={r.studentId} className="border-t"><td className="p-2">{r.position ?? "—"}</td><td className="p-2">{r.name}</td><td className="p-2">{r.average ?? "—"}%</td><td className="p-2">{r.remark}</td></tr>)}</tbody></table></div>}</section>;
}

export function FinanceCompetitorPanel({ schoolId, academics, finance, onDone }: any) {
  const [classId, setClassId] = useState(""); const [termId, setTermId] = useState(""); const [feeId, setFeeId] = useState("");
  const [guardianId, setGuardianId] = useState(""); const [amount, setAmount] = useState(""); const [reference, setReference] = useState("");
  const [preview, setPreview] = useState<any>(null);
  const bulk = trpc.nsos.finance.bulkInvoices.useMutation({ onSuccess: r => { setPreview(r); toast.success(r.preview ? `Preview: ${r.plan.length} pupils, ${r.skipped} skipped.` : `Created ${r.created} invoices, skipped ${r.skipped}.`); onDone?.(); }, onError: e => toast.error(e.message) });
  const family = trpc.nsos.finance.recordFamilyPayment.useMutation({ onSuccess: r => { toast.success(`Allocated across ${r.allocations.length} sibling invoices. Unallocated ${r.unallocated}.`); onDone?.(); }, onError: e => toast.error(e.message) });
  const recon = trpc.nsos.finance.reconciliationPreview.useQuery({ schoolId, transfers: [{ reference: reference || "NONE", amount: Number(amount || 1) }] }, { enabled: false });
  const data = academics?.data ?? academics ?? {}; const fees = finance?.data?.feeStructures ?? finance?.feeStructures ?? [];
  const today = new Date().toISOString().slice(0, 10);
  return <section className={card}><h3 className="font-bold">Bulk fees, sibling payment and reconciliation</h3><p className="text-xs text-[#68776e]">Manual bank transfer only. Ambiguous references stay exceptions. No online collection claim.</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-3"><select aria-label="Invoice class" className={input} value={classId} onChange={e => setClassId(e.target.value)}><option value="">Class</option>{(data.classes ?? []).map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><select aria-label="Invoice term" className={input} value={termId} onChange={e => setTermId(e.target.value)}><option value="">Term</option>{(data.terms ?? []).map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}</select><select aria-label="Fee structure" className={input} value={feeId} onChange={e => setFeeId(e.target.value)}><option value="">Fee</option>{fees.map((f: any) => <option key={f.id} value={f.id}>{f.name} · ₦{Number(f.amount).toLocaleString()}</option>)}</select></div>
    <div className="mt-3 flex flex-wrap gap-2"><button className={btn} disabled={!classId || !termId || !feeId} onClick={() => bulk.mutate({ schoolId, classId: Number(classId), termId: Number(termId), feeStructureIds: [Number(feeId)], issueDate: today, previewOnly: true })}>Preview bulk invoices</button><button className={btn} disabled={!preview?.preview} onClick={() => bulk.mutate({ schoolId, classId: Number(classId), termId: Number(termId), feeStructureIds: [Number(feeId)], issueDate: today, previewOnly: false })}>Confirm create</button></div>
    {preview && <p className="mt-2 text-sm">Plan {preview.plan.length} pupils, skipped {preview.skipped}, created {preview.created}.</p>}
    <div className="mt-6 grid gap-3 sm:grid-cols-3"><input aria-label="Guardian ID" className={input} placeholder="Guardian ID" value={guardianId} onChange={e => setGuardianId(e.target.value)} /><input aria-label="Family payment amount" className={input} placeholder="Amount" type="number" value={amount} onChange={e => setAmount(e.target.value)} /><input aria-label="Bank reference" className={input} placeholder="Bank reference" value={reference} onChange={e => setReference(e.target.value)} /></div>
    <div className="mt-3 flex flex-wrap gap-2"><button className={btn} disabled={!guardianId || !amount} onClick={() => family.mutate({ schoolId, guardianId: Number(guardianId), amount: Number(amount), paidOn: today, method: "bank_transfer", reference: reference || undefined })}>Allocate family payment</button><button className={btn} disabled={!reference || !amount} onClick={() => recon.refetch()}>Check reference</button></div>
    {recon.data && <p className="mt-2 text-sm">Matched {recon.data.matched.length}. Exceptions {recon.data.exceptions.length}. {recon.data.note}</p>}</section>;
}

export function TrustPanel({ schoolId, students }: any) {
  const [studentId, setStudentId] = useState(""); const [guardianId, setGuardianId] = useState("");
  const [fileResult, setFileResult] = useState<GridResult | null>(null);
  const register = trpc.nsos.trust.pickupRegister.useQuery({ schoolId, studentId: Number(studentId || 0) }, { enabled: !!studentId });
  const release = trpc.nsos.trust.recordPickup.useMutation({ onSuccess: r => toast[r.release ? "success" : "error"](r.release ? `Release approved: ${r.personName ?? "guardian approved change"}` : "Hold child and call guardian. Not authorised."), onError: e => toast.error(e.message) });
  const queue = trpc.nsos.trust.queueParentMessage.useMutation({ onSuccess: () => toast.success("Queued for manual private sending. Nothing sent automatically."), onError: e => toast.error(e.message) });
  const list = students?.data ?? students ?? [];
  return <section className={card}><h3 className="font-bold">Safeguarding, parent desk and migration preview</h3><p className="text-xs text-[#68776e]">Approved pickup register from linked guardians. Release and hold decisions are audit logged. Parent messages queue for manual sending only.</p>
    <div className="mt-4 grid gap-3 sm:grid-cols-2"><select aria-label="Pickup pupil" className={input} value={studentId} onChange={e => setStudentId(e.target.value)}><option value="">Select pupil</option>{list.map((s: any) => <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>)}</select><select aria-label="Pickup guardian" className={input} value={guardianId} onChange={e => setGuardianId(e.target.value)}><option value="">Select approved person</option>{register.data?.approved.map(g => <option key={g.guardianId} value={g.guardianId}>{g.name} · {g.relationship}</option>)}</select></div>
    <button className={`${btn} mt-3`} disabled={!studentId} onClick={() => release.mutate({ schoolId, studentId: Number(studentId), guardianId: guardianId ? Number(guardianId) : undefined })}>Check and record release</button>
    <div className="mt-6 grid gap-3 sm:grid-cols-2"><input aria-label="Parent guardian ID" className={input} placeholder="Guardian ID for private message" id="parent-guardian" /><button className={btn} onClick={() => { const el = document.getElementById("parent-guardian") as HTMLInputElement; queue.mutate({ schoolId, guardianId: Number(el.value), kind: "transactional", subject: "Private school update", body: "Hello, this is a private update from the school office. Please reply here if you need help.", consentTransactional: true, consentMarketing: false }); }}>Queue private parent message</button></div>
    <label className="mt-6 block text-sm font-semibold">Excel migration preview (.xlsx, .csv, .tsv, parsed locally)
      <input aria-label="Migration file" type="file" accept=".xlsx,.csv,.tsv,.txt" className="mt-2 block w-full text-sm" onChange={async e => { const f = e.target.files?.[0]; if (!f) return; try { const r = await parseMigrationFile(f); setFileResult(r); toast.success(`Preview ${r.rows.length} rows. Nothing imported yet.`); } catch (err: any) { toast.error(err.message); } }} /></label>
    {fileResult && <div className="mt-3 text-sm"><p>{fileResult.rows.length} rows, columns {fileResult.headers.join(", ")}.</p>{fileResult.warnings.map((w, i) => <p key={i} className="text-[#8a5a12]">{w}</p>)}<pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-[#f7faf7] p-3 text-xs">{JSON.stringify(fileResult.rows.slice(0, 3), null, 2)}</pre><p className="text-xs text-[#68776e]">Preview only. Import uses the existing confirmed migration flow. Rollback is refused when later records depend on created pupils.</p></div>}
  </section>;
}
