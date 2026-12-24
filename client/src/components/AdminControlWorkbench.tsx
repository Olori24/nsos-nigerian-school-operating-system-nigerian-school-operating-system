import { trpc } from "@/lib/trpc";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

const input = "min-h-11 w-full min-w-0 rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const btn = "min-h-11 rounded-xl bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const ghost = "min-h-11 rounded-xl border border-[#cfdcd2] bg-white px-3 py-2 text-xs font-bold text-[#24493a] disabled:opacity-50";
const card = "min-w-0 rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6";
const note = "mt-1 text-xs leading-5 text-[#68776e]";
const money = (v: number) => `NGN ${Number(v || 0).toLocaleString()}`;
const when = (v?: string | null) => v ? new Date(v).toLocaleString() : "Not recorded";
const err = (e: { message: string }) => toast.error(e.message);

function Section({ title, hint, children }: { title: string; hint: string; children: React.ReactNode }) {
  return <section className={card}><h3 className="font-bold text-[#17382e]">{title}</h3><p className={note}>{hint}</p><div className="mt-4 grid min-w-0 gap-3">{children}</div></section>;
}

export function AdminControlWorkbench({ schoolId }: { schoolId: number }) {
  const overview = trpc.nsos.adminControl.overview.useQuery({ schoolId });
  const [query, setQuery] = useState("");
  const [f, setF] = useState<Record<string, string>>({});
  const [supportView, setSupportView] = useState<any>(null);
  const recorded = useRef(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const refresh = () => void overview.refetch();
  const done = (msg: string) => () => { toast.success(msg); refresh(); };

  const usage = trpc.nsos.adminControl.recordUsage.useMutation();
  useEffect(() => {
    if (!recorded.current) { recorded.current = true; usage.mutate({ schoolId, feature: "admin_control" }); }
    // Record feature name only, once per open. No query, name, or personal data.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schoolId]);

  const userAccess = trpc.nsos.adminControl.userAccess.useMutation({ onSuccess: done("User access updated and audited."), onError: err });
  const deletion = trpc.nsos.adminControl.deletionStep.useMutation({ onSuccess: r => { toast.success(`Deletion ${r.status}.`); if ("requestId" in r) setF({ ...f, deletionId: r.requestId }); refresh(); }, onError: err });
  const refund = trpc.nsos.adminControl.refundStep.useMutation({ onSuccess: r => { toast.success(`Refund ${r.status}. No provider payout claimed.`); setF({ ...f, refundId: r.refundId }); refresh(); }, onError: err });
  const resolveError = trpc.nsos.adminControl.resolveError.useMutation({ onSuccess: done("Error marked resolved."), onError: err });
  const broadcast = trpc.nsos.adminControl.broadcast.useMutation({ onSuccess: r => { toast.success(`Broadcast ${r.status} for ${r.recipientCount} people. ${r.note}`); refresh(); }, onError: err });
  const supportRequest = trpc.nsos.adminControl.supportConsentRequest.useMutation({ onSuccess: r => { toast.success("Support consent requested. The user must grant it."); setF({ ...f, supportId: r.requestId }); refresh(); }, onError: err });
  const openSupport = trpc.nsos.adminControl.openSupportView.useMutation({ onSuccess: r => { setSupportView(r); toast.success("Read only support view opened and audited."); refresh(); }, onError: err });

  const data: any = overview.data;
  const directory = useMemo(() => (data?.directory ?? []).filter((u: any) => !query.trim() || [u.name, u.email ?? "", u.schoolRole, u.status].join(" ").toLowerCase().includes(query.trim().toLowerCase())), [data, query]);

  if (overview.isLoading) return <section className={card} aria-label="Admin Control loading"><h2 className="text-xl font-bold text-[#17382e]">Admin Control</h2><p className={note}>Loading directory, money, usage, errors and notifications.</p></section>;
  if (overview.error) return <section className={card} aria-label="Admin Control unavailable"><h2 className="text-xl font-bold text-[#17382e]">Admin Control</h2><p className="mt-2 text-sm text-[#a13e38]">{overview.error.message}</p></section>;

  const m = data.metrics;
  return <div className="grid min-w-0 gap-5" aria-label="Admin Control">
    <section className="min-w-0 rounded-[1.4rem] bg-[#102a24] p-5 text-white shadow-sm sm:p-7">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b9d5c0]">Owner and admin only · school scoped · audited</p>
      <h2 className="mt-2 text-2xl font-bold tracking-tight">Admin Control</h2>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-[#d7e6dc]">Every user, signup, last login, active windows, ban and deletion, failed payments, refunds, most used feature, error inbox, notifications, broadcast and consent based read only support view.</p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {[["Users", m.users], ["Active today", m.activeToday], ["Active week", m.activeWeek], ["Active month", m.activeMonth], ["Dormant 30d", m.dormant30], ["Failed payments", m.failedPayments], ["Open errors", m.openErrors], ["Net collected", money(m.netCollected)]].map(([label, value]) => <div key={String(label)} className="min-w-0 rounded-xl bg-white/10 p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#b9d5c0]">{label}</p><p className="mt-1 break-words text-lg font-bold">{value}</p></div>)}
      </div>
      <p className="mt-4 text-xs leading-5 text-[#d7e6dc]">Invoiced {money(m.invoiced)} · collected {money(m.collected)} · refunded {money(m.refunded)} · suspended {m.suspended}. {data.gates.directory}</p>
    </section>

    <div className="grid min-w-0 gap-5 xl:grid-cols-2">
      <Section title="User directory, signup and last login" hint="Search name, email, role or status. Ban suspends this school membership and signs the user out everywhere. Reactivate restores school access.">
        <input aria-label="Search user directory" className={input} placeholder="Search directory" value={query} onChange={e => setQuery(e.target.value)} />
        <ul className="grid gap-2">{directory.slice(0, 30).map((u: any) => <li key={u.userId} className="min-w-0 rounded-xl bg-[#f7faf7] p-3 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><p className="break-words font-bold text-[#17382e]">{u.name} <span className="font-normal text-[#68776e]">#{u.userId}</span></p><p className="break-all text-xs text-[#68776e]">{u.email ?? "No email"} · {u.schoolRole} · {u.status}</p></div><span className="rounded-full bg-[#eef6f0] px-2 py-1 text-[11px] font-bold text-[#24493a]">{u.activeToday ? "Active today" : u.activeWeek ? "Active week" : u.activeMonth ? "Active month" : "Dormant"}</span></div>
          <p className="mt-2 text-xs leading-5 text-[#40554b]">Signup {when(u.signupAt)} · last login {when(u.lastLoginAt)} · sessions {u.activeSessions}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {u.status !== "suspended" ? <button className={ghost} onClick={() => userAccess.mutate({ schoolId, targetUserId: u.userId, action: "ban", reason: f.reason || "Admin access review" })}>Ban user</button> : <button className={ghost} onClick={() => userAccess.mutate({ schoolId, targetUserId: u.userId, action: "reactivate", reason: f.reason || "Admin access restored" })}>Reactivate</button>}
            <button className={ghost} onClick={() => deletion.mutate({ schoolId, targetUserId: u.userId, action: "request", reason: f.reason || "Admin deletion request" })}>Request deletion</button>
            <button className={ghost} onClick={() => supportRequest.mutate({ schoolId, targetUserId: u.userId, reason: f.reason || "Help with account issue" })}>Request support consent</button>
          </div>
        </li>)}</ul>
        <input aria-label="Admin action reason" className={input} placeholder="Reason for ban, deletion or support request" value={f.reason ?? ""} onChange={set("reason")} />
      </Section>

      <Section title="Delete user with approval" hint={data.gates.deletion}>
        <input aria-label="Deletion request ID" className={input} placeholder="Deletion request ID" value={f.deletionId ?? ""} onChange={set("deletionId")} />
        <input aria-label="Type DELETE to confirm" className={input} placeholder="Type DELETE to confirm execution" value={f.deleteConfirm ?? ""} onChange={set("deleteConfirm")} />
        <div className="flex flex-wrap gap-2">
          <button className={btn} disabled={!f.deletionId} onClick={() => deletion.mutate({ schoolId, requestId: f.deletionId, action: "approve" })}>Approve deletion</button>
          <button className={ghost} disabled={!f.deletionId} onClick={() => deletion.mutate({ schoolId, requestId: f.deletionId, action: "reject" })}>Reject</button>
          <button className={btn} disabled={!f.deletionId || f.deleteConfirm !== "DELETE"} onClick={() => deletion.mutate({ schoolId, requestId: f.deletionId, action: "execute", confirmation: f.deleteConfirm })}>Execute anonymisation</button>
        </div>
        <ul className="grid gap-2 text-sm">{data.deletions.slice(0, 8).map((d: any) => <li key={d.recordId} className="break-all rounded-lg bg-[#f7faf7] p-3">User #{d.targetUserId} · {d.status} · {d.recordId}</li>)}</ul>
      </Section>

      <Section title="Failed payments and refunds" hint={data.gates.refunds}>
        <ul className="grid gap-2 text-sm">{data.failedPayments.slice(0, 12).map((p: any) => <li key={p.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#fff8ec] p-3"><span className="min-w-0 break-words">{p.label} · {p.kind} · {p.status}</span><strong>{money(p.amount)}</strong></li>)}{!data.failedPayments.length && <li className="text-sm text-[#68776e]">No failed, overdue, partial or exception payment right now.</li>}</ul>
        <div className="grid gap-3 sm:grid-cols-2">
          <select aria-label="Payment to refund" className={input} value={f.paymentId ?? ""} onChange={set("paymentId")}><option value="">Select payment</option>{data.payments.map((p: any) => <option key={p.id} value={p.id}>{p.receiptNo} · {money(p.amount)} · refunded {money(p.refunded)}</option>)}</select>
          <input aria-label="Refund amount" className={input} placeholder="Refund amount NGN" inputMode="numeric" value={f.refundAmount ?? ""} onChange={set("refundAmount")} />
        </div>
        <input aria-label="Refund reason" className={input} placeholder="Refund reason" value={f.refundReason ?? ""} onChange={set("refundReason")} />
        <input aria-label="Refund ID" className={input} placeholder="Refund ID" value={f.refundId ?? ""} onChange={set("refundId")} />
        <input aria-label="Manual refund reference" className={input} placeholder="Manual payout reference after payment outside system" value={f.refundRef ?? ""} onChange={set("refundRef")} />
        <div className="flex flex-wrap gap-2">
          <button className={btn} disabled={!f.paymentId || !f.refundAmount} onClick={() => refund.mutate({ schoolId, paymentId: Number(f.paymentId), amount: Number(f.refundAmount), reason: f.refundReason || "Refund requested", action: "request" })}>Request refund</button>
          <button className={ghost} disabled={!f.refundId} onClick={() => refund.mutate({ schoolId, refundId: f.refundId, action: "approve" })}>Approve refund</button>
          <button className={ghost} disabled={!f.refundId} onClick={() => refund.mutate({ schoolId, refundId: f.refundId, action: "reject" })}>Reject</button>
          <button className={btn} disabled={!f.refundId} onClick={() => refund.mutate({ schoolId, refundId: f.refundId, action: "record", externalReference: f.refundRef || undefined })}>Record manual refund</button>
        </div>
        <ul className="grid gap-2 text-sm">{data.refunds.slice(0, 8).map((r: any) => <li key={r.recordId} className="break-all rounded-lg bg-[#f7faf7] p-3">{r.receiptNo} · {money(r.amount)} · {r.status} · {r.recordId}</li>)}</ul>
      </Section>

      <Section title="Most used feature" hint="Privacy safe feature names only. No search text, pupil data, message body or personal content is recorded for usage.">
        <p className="text-sm text-[#40554b]">{data.usage.totalEvents} usage events recorded in this school.</p>
        <ul className="grid gap-2">{data.usage.mostUsed.map((u: any, i: number) => <li key={u.feature} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#f7faf7] p-3 text-sm"><span>{i + 1}. {u.feature.replaceAll("_", " ")}</span><strong>{u.count}</strong></li>)}{!data.usage.mostUsed.length && <li className="text-sm text-[#68776e]">No usage event yet. Opening Admin Control records the first feature event.</li>}</ul>
      </Section>

      <Section title="Error inbox" hint="Automation failures, failed messages and security denials in one queue. Resolve with a note, every resolution audited through the ops record.">
        <ul className="grid gap-2">{data.errors.slice(0, 20).map((e: any) => <li key={e.id} className="min-w-0 rounded-lg bg-[#f7faf7] p-3 text-sm"><p className="break-words font-bold text-[#17382e]">{e.title}</p><p className="mt-1 break-words text-xs text-[#68776e]">{e.source} · {e.status} · {when(e.occurredAt)} · {e.detail}</p>{e.status === "open" && <button className={`${ghost} mt-2`} onClick={() => resolveError.mutate({ schoolId, errorId: e.id, note: f.errorNote || "Reviewed in Admin Control" })}>Resolve error</button>}</li>)}{!data.errors.length && <li className="text-sm text-[#68776e]">No error recorded.</li>}</ul>
        <input aria-label="Error resolution note" className={input} placeholder="Resolution note" value={f.errorNote ?? ""} onChange={set("errorNote")} />
      </Section>

      <Section title="Notifications and broadcast" hint={data.gates.broadcast}>
        <input aria-label="Broadcast title" className={input} placeholder="Broadcast title" value={f.broadcastTitle ?? ""} onChange={set("broadcastTitle")} />
        <textarea aria-label="Broadcast body" className={input} placeholder="Broadcast message" value={f.broadcastBody ?? ""} onChange={set("broadcastBody")} />
        <div className="grid gap-3 sm:grid-cols-2">
          <select aria-label="Broadcast channel" className={input} value={f.broadcastChannel ?? "in_app"} onChange={set("broadcastChannel")}><option value="in_app">In app now</option><option value="email">Email queue</option><option value="sms">SMS queue</option><option value="whatsapp">WhatsApp queue</option></select>
          <select aria-label="Broadcast audience" className={input} value={f.broadcastAudience ?? "everyone"} onChange={set("broadcastAudience")}><option value="everyone">Everyone</option><option value="staff">Staff</option><option value="students">Students</option><option value="guardians">Guardians</option></select>
        </div>
        <button className={btn} disabled={!f.broadcastTitle || !f.broadcastBody} onClick={() => broadcast.mutate({ schoolId, title: f.broadcastTitle, body: f.broadcastBody, channel: (f.broadcastChannel ?? "in_app") as any, audience: (f.broadcastAudience ?? "everyone") as any })}>Send or queue broadcast</button>
        <ul className="grid gap-2 text-sm">{data.notifications.slice(0, 12).map((n: any) => <li key={n.id} className="break-words rounded-lg bg-[#f7faf7] p-3">{n.subject ?? "School message"} · {n.channel} · {n.audience} · {n.status} · {n.recipientCount} people</li>)}</ul>
      </Section>

      <Section title="Safe read only support view" hint={data.gates.supportView}>
        <input aria-label="Support consent request ID" className={input} placeholder="Support consent request ID" value={f.supportId ?? ""} onChange={set("supportId")} />
        <button className={btn} disabled={!f.supportId} onClick={() => openSupport.mutate({ schoolId, requestId: f.supportId })}>Open read only support view</button>
        {supportView && <div className="rounded-xl border border-[#e8dcbf] bg-[#fff8ec] p-4 text-sm" role="status"><p className="font-bold text-[#805615]">{supportView.banner}</p><p className="mt-2 break-words">{supportView.user.name} · {supportView.user.email ?? "No email"} · {supportView.user.schoolRole} · {supportView.user.status}</p><p className="mt-1 text-xs text-[#68776e]">Signup {when(supportView.user.signupAt)} · last login {when(supportView.user.lastLoginAt)} · consent expires {when(supportView.expiresAt)}</p></div>}
        <ul className="grid gap-2 text-sm">{data.supportConsents.slice(0, 8).map((s: any) => <li key={s.recordId} className="break-all rounded-lg bg-[#f7faf7] p-3">User #{s.targetUserId} · {s.status} · expires {when(s.expiresAt)} · {s.recordId}</li>)}</ul>
        <p className="text-xs leading-5 text-[#68776e]">The target user grants, declines or revokes from their own signed in account through the consent decision route. Admin cannot grant consent for them.</p>
      </Section>

      <Section title="Audit trail" hint="Latest school security events, including ban, deletion, refund, broadcast and support view actions.">
        <ul className="grid gap-2 text-sm">{data.audit.slice(0, 20).map((a: any) => <li key={a.id} className="break-words rounded-lg bg-[#f7faf7] p-3">{a.eventType} · {a.targetType} {a.targetId ?? ""} · actor #{a.actorUserId ?? "system"} · {when(a.occurredAt)}</li>)}</ul>
      </Section>
    </div>
  </div>;
}
