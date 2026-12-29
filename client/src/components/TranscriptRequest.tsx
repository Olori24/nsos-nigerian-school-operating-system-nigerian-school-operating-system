import { useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { transcriptCsv, transcriptDispatchMessage, transcriptNextStatuses } from "../../../shared/transcriptCore";

const input = "min-h-11 w-full rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const label = "grid gap-1.5 text-xs font-semibold text-[#43534c]";
const primary = "min-h-11 rounded-lg bg-[#0f5c4f] px-4 text-sm font-semibold text-white disabled:opacity-60";
const ghost = "min-h-10 rounded-lg border border-[#0f5c4f] px-3 text-sm font-semibold text-[#0f5c4f] disabled:opacity-60";

const naira = (value: number) => `NGN ${Number(value || 0).toLocaleString("en-NG")}`;
const pretty = (value: string) => String(value ?? "").replace(/_/g, " ");

function downloadCsv(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

type Draft = {
  studentId: string; kind: string; copies: string; delivery: string;
  destinationName: string; destinationEmail: string; destinationAddress: string;
  purpose: string; contactEmail: string; contactPhone: string;
  feePerCopyNgn: string; dueDate: string; notes: string;
};

const emptyDraft: Draft = {
  studentId: "", kind: "official", copies: "1", delivery: "pickup",
  destinationName: "", destinationEmail: "", destinationAddress: "",
  purpose: "", contactEmail: "", contactPhone: "",
  feePerCopyNgn: "0", dueDate: "", notes: "",
};

export function TranscriptRequest({ schoolId, role }: { schoolId: number; role: string }) {
  const canManage = role === "owner" || role === "admin";
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [tracking, setTracking] = useState("");
  const [waiver, setWaiver] = useState("");
  const utils = trpc.useUtils();
  const overview = trpc.nsos.ops.transcriptOverview.useQuery({ schoolId }, { enabled: canManage });
  const refresh = () => utils.nsos.ops.transcriptOverview.invalidate();
  const create = trpc.nsos.ops.createTranscriptRequest.useMutation({
    onSuccess: async result => { toast.success(result.note); setDraft(emptyDraft); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const update = trpc.nsos.ops.updateTranscriptRequest.useMutation({
    onSuccess: async result => { toast.success(result.note); setReason(""); await refresh(); },
    onError: error => toast.error(error.message),
  });
  const data = overview.data;
  const rows = useMemo(() => (data?.requests ?? []).filter((row: any) => {
    if (statusFilter === "open" && ["delivered", "rejected", "cancelled"].includes(row.status)) return false;
    if (statusFilter === "overdue" && !row.overdue) return false;
    if (!["all", "open", "overdue"].includes(statusFilter) && row.status !== statusFilter) return false;
    const needle = search.trim().toLowerCase();
    if (!needle) return true;
    return [row.alumnusName, row.admissionNo, row.reference, row.destinationName ?? "", row.kind]
      .join(" ").toLowerCase().includes(needle);
  }), [data, search, statusFilter]);
  const open = (data?.requests ?? []).find((row: any) => row.requestId === openId) ?? null;

  const act = (row: any, patch: Record<string, unknown>) =>
    update.mutate({ schoolId, requestId: row.requestId, ...patch } as any);

  return (
    <section className="rounded-2xl border border-[#dfe5df] bg-white p-4 sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-[#17382e]">Transcript request</h2>
        <p className="mt-1 max-w-2xl text-sm text-[#62726a]">
          Log alumni transcript requests and track them to delivery. Approval needs verified identity
          and clearance, dispatch needs the fee marked paid or waived. Fees are office records only:
          nothing is collected or posted here, and messages are manual.
        </p>
      </div>

      {!canManage ? (
        <p className="mt-4 rounded-lg bg-[#f1f4f0] p-4 text-sm text-[#43534c]">
          Transcript requests hold alumni contact and destination details. Only the school owner and administrators can open them.
        </p>
      ) : overview.isLoading ? (
        <p className="mt-4 text-sm text-[#62726a]">Loading transcript requests...</p>
      ) : overview.isError ? (
        <p className="mt-4 rounded-lg bg-[#fdecea] p-4 text-sm text-[#8c352d]">{overview.error.message}</p>
      ) : data ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Requests", data.summary.total],
              ["Open", data.summary.open],
              ["Awaiting clearance", data.summary.awaitingClearance],
              ["Overdue", data.summary.overdue],
              ["Ready", data.summary.ready],
              ["Dispatched", data.summary.dispatched],
              ["Delivered", data.summary.delivered],
              ["Fees paid record", naira(data.summary.feesPaidNgn)],
            ].map(([title, value]) => (
              <div key={String(title)} className="rounded-xl bg-[#f4f7f4] p-3">
                <p className="text-xl font-bold text-[#17382e]">{value}</p>
                <p className="text-xs font-semibold text-[#62726a]">{title}</p>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-[#62726a]">{data.summary.note}</p>

          <form
            className="mt-5 rounded-xl bg-[#f4f7f4] p-4"
            onSubmit={event => {
              event.preventDefault();
              if (!draft.studentId) { toast.error("Choose an alumnus first."); return; }
              create.mutate({
                schoolId, studentId: Number(draft.studentId),
                request: {
                  kind: draft.kind as any, copies: Number(draft.copies || 1),
                  delivery: draft.delivery as any,
                  destinationName: draft.destinationName || undefined,
                  destinationEmail: draft.destinationEmail || undefined,
                  destinationAddress: draft.destinationAddress || undefined,
                  purpose: draft.purpose || undefined,
                  contactEmail: draft.contactEmail || undefined,
                  contactPhone: draft.contactPhone || undefined,
                  feePerCopyNgn: Number(draft.feePerCopyNgn || 0),
                  dueDate: draft.dueDate || undefined,
                  notes: draft.notes || undefined,
                },
              });
            }}
          >
            <h3 className="font-bold text-[#17382e]">Log transcript request</h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <label className={`${label} sm:col-span-2`}>Alumnus
                <select className={input} value={draft.studentId} onChange={e => setDraft({ ...draft, studentId: e.target.value })}>
                  <option value="">Choose alumnus from register</option>
                  {data.alumni.map((row: any) => (
                    <option key={row.studentId} value={row.studentId}>
                      {row.name} ({row.admissionNo}){row.graduationYear ? `, class of ${row.graduationYear}` : ""}
                      {row.certificateReady === false ? ", certificate withheld" : ""}
                    </option>
                  ))}
                </select>
              </label>
              <label className={label}>Type
                <select className={input} value={draft.kind} onChange={e => setDraft({ ...draft, kind: e.target.value })}>
                  <option value="official">Official</option>
                  <option value="student_copy">Student copy</option>
                  <option value="employer">Employer</option>
                  <option value="university">University</option>
                  <option value="embassy">Embassy</option>
                </select>
              </label>
              <label className={label}>Copies
                <input className={input} type="number" min="1" max="10" value={draft.copies} onChange={e => setDraft({ ...draft, copies: e.target.value })} />
              </label>
              <label className={label}>Delivery
                <select className={input} value={draft.delivery} onChange={e => setDraft({ ...draft, delivery: e.target.value })}>
                  <option value="pickup">Pickup</option>
                  <option value="email">Email</option>
                  <option value="courier">Courier</option>
                  <option value="institution">Direct to institution</option>
                </select>
              </label>
              <label className={label}>Fee per copy NGN
                <input className={input} type="number" min="0" value={draft.feePerCopyNgn} onChange={e => setDraft({ ...draft, feePerCopyNgn: e.target.value })} />
              </label>
              <label className={label}>Destination name
                <input className={input} value={draft.destinationName} onChange={e => setDraft({ ...draft, destinationName: e.target.value })} placeholder="University, employer or recipient" />
              </label>
              <label className={label}>Destination email
                <input className={input} type="email" value={draft.destinationEmail} onChange={e => setDraft({ ...draft, destinationEmail: e.target.value })} />
              </label>
              <label className={label}>Due date
                <input className={input} type="date" value={draft.dueDate} onChange={e => setDraft({ ...draft, dueDate: e.target.value })} />
              </label>
              <label className={`${label} sm:col-span-2`}>Destination address
                <input className={input} value={draft.destinationAddress} onChange={e => setDraft({ ...draft, destinationAddress: e.target.value })} placeholder="Needed for courier" />
              </label>
              <label className={label}>Purpose
                <input className={input} value={draft.purpose} onChange={e => setDraft({ ...draft, purpose: e.target.value })} placeholder="Admission, employment, visa" />
              </label>
              <label className={label}>Contact email
                <input className={input} type="email" value={draft.contactEmail} onChange={e => setDraft({ ...draft, contactEmail: e.target.value })} placeholder="Blank uses alumni profile" />
              </label>
              <label className={label}>Contact phone
                <input className={input} value={draft.contactPhone} onChange={e => setDraft({ ...draft, contactPhone: e.target.value })} placeholder="Blank uses alumni profile" />
              </label>
              <label className={label}>Notes
                <input className={input} value={draft.notes} onChange={e => setDraft({ ...draft, notes: e.target.value })} />
              </label>
            </div>
            <p className="mt-2 text-xs text-[#62726a]">
              Total fee record: {naira(Number(draft.copies || 1) * Number(draft.feePerCopyNgn || 0))}. Record only, no payment is taken here.
            </p>
            <button type="submit" disabled={create.isPending} className={`${primary} mt-3`}>
              {create.isPending ? "Logging..." : "Log request"}
            </button>
            {!data.alumni.length ? (
              <p className="mt-3 text-sm text-[#7a5a10]">No alumni yet. Approve a graduation batch first, then requests can be logged.</p>
            ) : null}
          </form>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <label className={`${label} sm:col-span-2`}>Search requests
              <input className={input} value={search} onChange={e => setSearch(e.target.value)} placeholder="Name, admission no, reference, destination" />
            </label>
            <label className={label}>Status
              <select className={input} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">All</option>
                <option value="open">Open</option>
                <option value="overdue">Overdue</option>
                {["requested", "under_review", "awaiting_clearance", "approved", "preparing", "ready", "dispatched", "delivered", "rejected", "cancelled"]
                  .map(status => <option key={status} value={status}>{pretty(status)}</option>)}
              </select>
            </label>
          </div>
          <button
            type="button" className={`${ghost} mt-3`}
            onClick={() => downloadCsv("transcript-requests.csv", transcriptCsv(rows.map((row: any) => ({
              reference: row.reference, name: row.alumnusName, admissionNo: row.admissionNo,
              graduationYear: row.graduationYear, kind: row.kind, copies: row.copies,
              delivery: row.delivery, destinationName: row.destinationName, status: row.status,
              paymentStatus: row.paymentStatus, totalFeeNgn: row.totalFeeNgn,
              dueDate: row.dueDate, trackingReference: row.trackingReference, createdAt: row.createdAt,
            }))))}
          >
            Download requests CSV
          </button>

          {!rows.length ? (
            <p className="mt-4 rounded-lg bg-[#fdf3d7] p-4 text-sm text-[#7a5a10]">
              No transcript requests match. Log one above for an alumnus in the register.
            </p>
          ) : (
            <div className="mt-4 grid gap-3">
              {rows.map((row: any) => (
                <article key={row.requestId} className="rounded-xl border border-[#e3eae4] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#17382e]">{row.alumnusName}</h3>
                      <p className="text-xs text-[#62726a]">
                        {row.reference} · {row.admissionNo}
                        {row.graduationYear ? ` · Class of ${row.graduationYear}` : ""}
                        {` · ${pretty(row.kind)} · ${row.copies} ${row.copies === 1 ? "copy" : "copies"} · ${pretty(row.delivery)}`}
                        {row.destinationName ? ` to ${row.destinationName}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-[#62726a]">
                        Fee {naira(row.totalFeeNgn)} ({pretty(row.paymentStatus ?? "unpaid")})
                        {row.dueDate ? ` · Due ${row.dueDate}` : ""}
                        {row.overdue ? " · Overdue" : ""}
                        {row.trackingReference ? ` · Tracking ${row.trackingReference}` : ""}
                        {row.certificateReady === false ? " · Certificate withheld, clearance needed" : ""}
                      </p>
                      <p className="text-xs font-semibold text-[#43534c]">
                        Identity {row.identityVerified ? "verified" : "not verified"} · Clearance {row.feeClearance || row.certificateReady || row.clearanceWaiverReason ? "recorded" : "missing"}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#eef1ef] px-2.5 py-1 text-xs font-semibold capitalize text-[#43534c]">{pretty(row.status)}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" className={ghost} onClick={() => { setOpenId(openId === row.requestId ? null : row.requestId); setTracking(row.trackingReference ?? ""); setWaiver(row.clearanceWaiverReason ?? ""); }}>
                      {openId === row.requestId ? "Close" : "Manage"}
                    </button>
                    {row.whatsapp ? (
                      <a className="inline-flex min-h-10 items-center rounded-lg border border-[#0f5c4f] px-3 text-sm font-semibold text-[#0f5c4f]" target="_blank" rel="noreferrer"
                        href={`https://wa.me/${row.whatsapp}?text=${encodeURIComponent(transcriptDispatchMessage({ alumnusName: row.alumnusName, reference: row.reference, status: row.status, delivery: row.delivery, destinationName: row.destinationName, trackingReference: row.trackingReference }))}`}>
                        WhatsApp update manually
                      </a>
                    ) : null}
                    {row.contactEmail ? (
                      <a className="inline-flex min-h-10 items-center rounded-lg border border-[#0f5c4f] px-3 text-sm font-semibold text-[#0f5c4f]"
                        href={`mailto:${row.contactEmail}?subject=${encodeURIComponent(`Transcript ${row.reference}`)}&body=${encodeURIComponent(transcriptDispatchMessage({ alumnusName: row.alumnusName, reference: row.reference, status: row.status, delivery: row.delivery, destinationName: row.destinationName, trackingReference: row.trackingReference }))}`}>
                        Email update manually
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}

          {open ? (
            <div className="mt-5 rounded-xl bg-[#f4f7f4] p-4">
              <h3 className="font-bold text-[#17382e]">Manage {open.reference}: {open.alumnusName}</h3>
              <p className="mt-1 text-xs text-[#62726a]">
                Tick identity and clearance before approval. Mark the fee paid or waived before dispatch.
                Courier dispatch needs a tracking reference. Reject and cancel need a reason.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <label className="flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-[#43534c]">
                  <input type="checkbox" checked={Boolean(open.identityVerified)} onChange={e => act(open, { identityVerified: e.target.checked })} />
                  Identity verified
                </label>
                <label className="flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-[#43534c]">
                  <input type="checkbox" checked={Boolean(open.feeClearance)} onChange={e => act(open, { feeClearance: e.target.checked })} />
                  Fees cleared
                </label>
                <label className={label}>Payment record
                  <select className={input} value={open.paymentStatus ?? "unpaid"} onChange={e => act(open, { paymentStatus: e.target.value })}>
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="waived">Waived</option>
                  </select>
                </label>
                <label className={label}>Clearance waiver reason
                  <input className={input} value={waiver} onChange={e => setWaiver(e.target.value)} placeholder="Only if clearance is waived" />
                </label>
                <label className={label}>Courier tracking reference
                  <input className={input} value={tracking} onChange={e => setTracking(e.target.value)} />
                </label>
                <label className={label}>Reason for reject or cancel
                  <input className={input} value={reason} onChange={e => setReason(e.target.value)} />
                </label>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={ghost} disabled={update.isPending}
                  onClick={() => act(open, { clearanceWaiverReason: waiver, trackingReference: tracking })}>
                  Save waiver and tracking
                </button>
                {transcriptNextStatuses(open.status).map(next => (
                  <button
                    key={next} type="button" disabled={update.isPending}
                    className={next === "rejected" || next === "cancelled" ? ghost : primary}
                    onClick={() => act(open, { status: next, reason, trackingReference: tracking, clearanceWaiverReason: waiver })}
                  >
                    Move to {pretty(next)}
                  </button>
                ))}
                {!transcriptNextStatuses(open.status).length ? (
                  <p className="text-sm text-[#62726a]">This request is closed. Terminal states do not move again.</p>
                ) : null}
              </div>
              {open.statusReason ? <p className="mt-3 text-xs text-[#62726a]">Recorded reason: {open.statusReason}</p> : null}
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
