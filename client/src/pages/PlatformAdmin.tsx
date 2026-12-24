import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

const input = "min-h-11 w-full min-w-0 rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base text-[#17382e] sm:text-sm";
const btn = "min-h-11 rounded-xl bg-[#0f5c4f] px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50";
const ghost = "min-h-11 rounded-xl border border-[#cfdcd2] bg-white px-3 py-2 text-xs font-bold text-[#24493a] disabled:opacity-50";
const danger = "min-h-11 rounded-xl border border-[#e5c4c0] bg-[#fff7f6] px-3 py-2 text-xs font-bold text-[#8c332c] disabled:opacity-50";
const card = "min-w-0 scroll-mt-24 rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6";
const note = "mt-1 text-xs leading-5 text-[#68776e]";
const money = (v: number) => `NGN ${Number(v || 0).toLocaleString()}`;
const when = (v?: string | null) => v ? new Date(v).toLocaleString() : "Not recorded";
const err = (e: { message: string }) => toast.error(e.message);

function Section({ id, title, hint, children }: { id: string; title: string; hint: string; children: React.ReactNode }) {
  return <section id={id} className={card}><h2 className="text-lg font-bold text-[#17382e]">{title}</h2><p className={note}>{hint}</p><div className="mt-4 grid min-w-0 gap-3">{children}</div></section>;
}

export default function PlatformAdmin() {
  const { user, loading, logout } = useAuth();
  const overview = trpc.nsos.platformAdmin.overview.useQuery(undefined, { enabled: Boolean(user), retry: false });
  const [query, setQuery] = useState("");
  const [schoolQuery, setSchoolQuery] = useState("");
  const [f, setF] = useState<Record<string, string>>({});
  const [supportView, setSupportView] = useState<any>(null);
  const recorded = useRef(false);
  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const refresh = () => void overview.refetch();
  const done = (msg: string) => () => { toast.success(msg); refresh(); };

  const usage = trpc.nsos.platformAdmin.recordUsage.useMutation();
  useEffect(() => {
    if (overview.data && !recorded.current) { recorded.current = true; usage.mutate({ feature: "platform_admin" }); }
    // Feature name only, once per open. No personal data in the usage event.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [overview.data]);

  const userAccess = trpc.nsos.platformAdmin.userAccess.useMutation({ onSuccess: done("School access updated and audited."), onError: err });
  const userAccessAll = trpc.nsos.platformAdmin.userAccessAll.useMutation({ onSuccess: r => { toast.success(`${r.changedMemberships} memberships updated. ${r.skippedOwnerSchools.length} owner memberships skipped.`); refresh(); }, onError: err });
  const deletion = trpc.nsos.platformAdmin.deletionStep.useMutation({ onSuccess: r => { toast.success(`Deletion ${r.status}.`); if ("requestId" in r) setF({ ...f, deletionId: r.requestId }); refresh(); }, onError: err });
  const refund = trpc.nsos.platformAdmin.refundStep.useMutation({ onSuccess: r => { toast.success(`Refund ${r.status}. No provider payout claimed.`); setF({ ...f, refundId: r.refundId }); refresh(); }, onError: err });
  const resolveError = trpc.nsos.platformAdmin.resolveError.useMutation({ onSuccess: done("Error marked resolved."), onError: err });
  const broadcast = trpc.nsos.platformAdmin.broadcast.useMutation({ onSuccess: r => { toast.success(`Broadcast ${r.status} across ${r.schools} schools for ${r.recipientCount} people. ${r.note}`); refresh(); }, onError: err });
  const supportRequest = trpc.nsos.platformAdmin.supportConsentRequest.useMutation({ onSuccess: r => { toast.success("Support consent requested. The user must grant it."); setF({ ...f, supportId: r.requestId }); refresh(); }, onError: err });
  const openSupport = trpc.nsos.platformAdmin.openSupportView.useMutation({ onSuccess: r => { setSupportView(r); toast.success("Read only support view opened and audited."); refresh(); }, onError: err });

  const data: any = overview.data;
  const directory = useMemo(() => (data?.directory ?? []).filter((u: any) => !query.trim() || [u.name, u.email ?? "", u.platformRole, ...u.memberships.flatMap((m: any) => [m.schoolName, m.role, m.status])].join(" ").toLowerCase().includes(query.trim().toLowerCase())), [data, query]);
  const schools = useMemo(() => (data?.schools ?? []).filter((s: any) => !schoolQuery.trim() || [s.name, s.shortCode, s.state ?? "", s.subscriptionStatus].join(" ").toLowerCase().includes(schoolQuery.trim().toLowerCase())), [data, schoolQuery]);

  if (loading) return <main className="grid min-h-screen place-items-center bg-[#07130f] p-6 text-[#c2d4c8]"><p>Loading NSOS admin...</p></main>;
  if (!user) return <main className="grid min-h-screen place-items-center bg-[#07130f] p-6 text-white">
    <section className="w-full max-w-md rounded-[1.4rem] border border-white/12 bg-white/5 p-6">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b9d5c0]">NSOS platform owner only</p>
      <h1 className="mt-2 text-3xl font-bold">Admin control centre</h1>
      <p className="mt-3 text-sm leading-6 text-white/70">Sign in with the configured platform owner account. After sign in, open this admin link again. Every route checks the owner account on the server.</p>
      <button className={`${btn} mt-5 w-full bg-white text-[#17382e]`} onClick={() => window.location.assign(`/api/auth/google/start?origin=${encodeURIComponent(window.location.origin)}`)}>Continue with Google</button>
      <a className="mt-4 block text-center text-sm font-bold text-[#b8dfc3]" href="/app">Open School OS app</a>
    </section>
  </main>;
  if (overview.isLoading) return <main className="grid min-h-screen place-items-center bg-[#f5f6f1] p-6 text-[#40554b]"><p>Loading every school, user, payment and error...</p></main>;
  if (overview.error || !data) return <main className="grid min-h-screen place-items-center bg-[#f5f6f1] p-6">
    <section className="w-full max-w-lg rounded-[1.4rem] border border-[#e0e5df] bg-white p-6 shadow-sm">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#8c332c]">Locked</p>
      <h1 className="mt-2 text-2xl font-bold text-[#17382e]">Platform owner only</h1>
      <p className="mt-3 text-sm leading-6 text-[#40554b]">This account cannot open the NSOS control centre. School owners, school admins, teachers, parents and students use their school workspace instead.</p>
      <p className="mt-2 break-words text-xs text-[#68776e]">{overview.error?.message}</p>
      <div className="mt-5 flex flex-wrap gap-2"><a className={btn} href="/app">Open School OS app</a><button className={ghost} onClick={() => void logout()}>Sign out</button></div>
    </section>
  </main>;

  const m = data.metrics;
  const nav = [["overview", "Overview"], ["schools", "Schools"], ["users", "Users"], ["money", "Money"], ["usage", "Usage"], ["errors", "Errors"], ["notify", "Notify"], ["support", "Support"], ["audit", "Audit"]];
  return <main className="min-h-screen bg-[#f5f6f1] text-[#17382e]">
    <header className="sticky top-0 z-20 border-b border-[#e0e5df] bg-[#f5f6f1]/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <div className="min-w-0"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#68776e]">NSOS School System</p><h1 className="truncate text-xl font-bold">Platform Admin</h1></div>
        <div className="flex flex-wrap items-center gap-2"><span className="max-w-[220px] truncate text-xs text-[#68776e]">{user.name ?? user.email}</span><a className={ghost} href="/app">School app</a><button className={ghost} onClick={refresh}>Refresh</button><button className={ghost} onClick={() => void logout()}>Sign out</button></div>
      </div>
      <nav aria-label="Admin sections" className="mx-auto flex max-w-[1440px] gap-2 overflow-x-auto px-4 pb-3 sm:px-8">{nav.map(([id, label]) => <a key={id} href={`#${id}`} className="min-h-11 shrink-0 rounded-full border border-[#cfdcd2] bg-white px-4 py-2.5 text-xs font-bold text-[#24493a]">{label}</a>)}</nav>
    </header>

    <div className="mx-auto grid max-w-[1440px] gap-5 px-4 py-5 sm:px-8 sm:py-8">
      <section id="overview" className="scroll-mt-32 rounded-[1.4rem] bg-[#102a24] p-5 text-white shadow-sm sm:p-7">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b9d5c0]">Configured platform owner only · all schools · audited</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight">Control the whole School System</h2>
        <p className="mt-2 max-w-4xl text-sm leading-6 text-[#d7e6dc]">Every school and user, signup and last login, ban and deletion, failed payments, revenue, active users, most used feature, error logs, notifications, refunds and consent based read only support view.</p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
          {[["Schools", m.schools], ["Users", m.users], ["Active today", m.activeToday], ["Active week", m.activeWeek], ["Active month", m.activeMonth], ["Failed payments", m.failedPayments], ["Open errors", m.openErrors], ["Platform collected", money(m.platformCollected)]].map(([label, value]) => <div key={String(label)} className="min-w-0 rounded-xl bg-white/10 p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#b9d5c0]">{label}</p><p className="mt-1 break-words text-lg font-bold">{value}</p></div>)}
        </div>
        <p className="mt-4 text-xs leading-5 text-[#d7e6dc]">School fees invoiced {money(m.schoolFeesInvoiced)} · collected {money(m.schoolFeesCollected)} · refunded {money(m.refunded)} · net {money(m.netSchoolFeesCollected)}. NSOS platform invoiced {money(m.platformInvoiced)} · collected {money(m.platformCollected)}. {data.gates.revenue}</p>
        <p className="mt-2 text-xs leading-5 text-[#b9d5c0]">{data.gates.access} Updated {when(data.generatedAt)}.</p>
      </section>

      <Section id="schools" title="All schools" hint="Search school, code, state or subscription. Failed payments and open errors are counted per school.">
        <input aria-label="Search schools" className={input} placeholder="Search schools" value={schoolQuery} onChange={e => setSchoolQuery(e.target.value)} />
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{schools.map((s: any) => <li key={s.id} className="min-w-0 rounded-xl bg-[#f7faf7] p-4 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><p className="break-words font-bold">{s.name}</p><p className="text-xs text-[#68776e]">{s.shortCode} · {s.state ?? "No state"} · {s.operatingType.replaceAll("_", " ")}</p></div><span className="rounded-full bg-[#eef6f0] px-2 py-1 text-[11px] font-bold">{s.subscriptionStatus.replaceAll("_", " ")}</span></div>
          <p className="mt-3 text-xs leading-5 text-[#40554b]">Users {s.users} · active memberships {s.activeMemberships} · suspended {s.suspendedMemberships}<br />School fees {money(s.schoolFeesCollected)} of {money(s.schoolFeesInvoiced)}<br />Platform {money(s.platformCollected)} of {money(s.platformInvoiced)}<br />Failed payments {s.failedPayments} · open errors {s.openErrors} · created {when(s.createdAt)}</p>
        </li>)}</ul>
        {!schools.length && <p className="text-sm text-[#68776e]">No school matches that search.</p>}
      </Section>

      <Section id="users" title="Every user, signup and last login" hint="Ban suspends memberships and revokes sessions. Owner memberships are skipped. Deletion and support consent stay school scoped and audited.">
        <input aria-label="Search every user" className={input} placeholder="Search name, email, school, role or status" value={query} onChange={e => setQuery(e.target.value)} />
        <input aria-label="Platform admin action reason" className={input} placeholder="Reason for ban, deletion or support request" value={f.reason ?? ""} onChange={set("reason")} />
        <p className="text-xs text-[#68776e]">Showing {Math.min(directory.length, 60)} of {directory.length} matching users. Search to narrow the list.</p>
        <ul className="grid gap-3 xl:grid-cols-2">{directory.slice(0, 60).map((u: any) => <li key={u.userId} className="min-w-0 rounded-xl bg-[#f7faf7] p-4 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><p className="break-words font-bold">{u.name} <span className="font-normal text-[#68776e]">#{u.userId}</span></p><p className="break-all text-xs text-[#68776e]">{u.email ?? "No email"} · platform {u.platformRole} · {u.loginMethod ?? "login method not recorded"}</p></div><span className="rounded-full bg-[#eef6f0] px-2 py-1 text-[11px] font-bold">{u.activeToday ? "Active today" : u.activeWeek ? "Active week" : u.activeMonth ? "Active month" : "Dormant"}</span></div>
          <p className="mt-2 text-xs leading-5 text-[#40554b]">Signup {when(u.signupAt)} · last login {when(u.lastLoginAt)} · active sessions {u.activeSessions}</p>
          <div className="mt-3 grid gap-2">{u.memberships.map((mem: any) => <div key={mem.membershipId} className="min-w-0 rounded-lg bg-white p-3">
            <p className="break-words text-xs font-bold">{mem.schoolName}</p><p className="text-xs text-[#68776e]">{mem.role} · {mem.status} · joined {when(mem.membershipAt)}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {mem.status !== "suspended" ? <button className={danger} disabled={mem.role === "owner"} onClick={() => userAccess.mutate({ schoolId: mem.schoolId, targetUserId: u.userId, action: "ban", reason: f.reason || "Platform admin access review" })}>Ban in school</button> : <button className={ghost} onClick={() => userAccess.mutate({ schoolId: mem.schoolId, targetUserId: u.userId, action: "reactivate", reason: f.reason || "Platform admin access restored" })}>Reactivate in school</button>}
              <button className={ghost} disabled={mem.role === "owner"} onClick={() => deletion.mutate({ schoolId: mem.schoolId, targetUserId: u.userId, action: "request", reason: f.reason || "Platform admin deletion request" })}>Request deletion</button>
              <button className={ghost} onClick={() => supportRequest.mutate({ schoolId: mem.schoolId, targetUserId: u.userId, reason: f.reason || "Help with account issue" })}>Request support consent</button>
            </div>
          </div>)}{!u.memberships.length && <p className="text-xs text-[#68776e]">No school membership.</p>}</div>
          <div className="mt-3 flex flex-wrap gap-2"><button className={danger} onClick={() => userAccessAll.mutate({ targetUserId: u.userId, action: "ban", reason: f.reason || "Platform admin access review" })}>Ban everywhere</button><button className={ghost} onClick={() => userAccessAll.mutate({ targetUserId: u.userId, action: "reactivate", reason: f.reason || "Platform admin access restored" })}>Reactivate everywhere</button></div>
        </li>)}</ul>
      </Section>

      <div className="grid min-w-0 gap-5 xl:grid-cols-2">
        <Section id="money" title="Revenue, failed payments and refunds" hint={`${data.gates.refunds} ${data.gates.revenue}`}>
          <div className="grid grid-cols-2 gap-3 text-sm">
            {[["School fees invoiced", money(m.schoolFeesInvoiced)], ["School fees collected", money(m.schoolFeesCollected)], ["Refunded", money(m.refunded)], ["Net school fees", money(m.netSchoolFeesCollected)], ["Platform invoiced", money(m.platformInvoiced)], ["Platform collected", money(m.platformCollected)], ["Total invoiced", money(m.totalInvoiced)], ["Total collected", money(m.totalCollected)]].map(([label, value]) => <div key={label} className="rounded-xl bg-[#f7faf7] p-3"><p className="text-[10px] font-bold uppercase tracking-wider text-[#68776e]">{label}</p><p className="mt-1 break-words font-bold">{value}</p></div>)}
          </div>
          <h3 className="font-bold">Failed and overdue payments</h3>
          <ul className="grid gap-2 text-sm">{data.failedPayments.slice(0, 30).map((p: any) => <li key={p.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#fff8ec] p-3"><span className="min-w-0 break-words">{p.schoolName} · {p.label} · {p.kind.replaceAll("_", " ")} · {p.status}</span><strong>{money(p.amount)}</strong></li>)}{!data.failedPayments.length && <li className="text-sm text-[#68776e]">No failed, overdue, partial or exception payment right now.</li>}</ul>
          <h3 className="font-bold">Process a school fee refund</h3>
          <select aria-label="Payment to refund" className={input} value={f.paymentKey ?? ""} onChange={set("paymentKey")}><option value="">Select payment</option>{data.payments.map((p: any) => <option key={`${p.schoolId}:${p.id}`} value={`${p.schoolId}:${p.id}`}>{p.schoolName} · {p.receiptNo} · {money(p.amount)} · refunded {money(p.refunded)}</option>)}</select>
          <input aria-label="Refund amount" className={input} placeholder="Refund amount NGN" inputMode="numeric" value={f.refundAmount ?? ""} onChange={set("refundAmount")} />
          <input aria-label="Refund reason" className={input} placeholder="Refund reason" value={f.refundReason ?? ""} onChange={set("refundReason")} />
          <button className={btn} disabled={!f.paymentKey || !f.refundAmount} onClick={() => { const [schoolId, paymentId] = f.paymentKey.split(":").map(Number); refund.mutate({ schoolId, paymentId, amount: Number(f.refundAmount), reason: f.refundReason || "Refund requested", action: "request" }); }}>Request refund</button>
          <ul className="grid gap-2 text-sm">{data.refunds.slice(0, 20).map((r: any) => <li key={`${r.schoolId}:${r.recordId}`} className="min-w-0 rounded-lg bg-[#f7faf7] p-3"><p className="break-words">{r.schoolName} · {r.receiptNo} · {money(r.amount)} · {r.status}</p><p className="break-all text-xs text-[#68776e]">{r.recordId}</p><div className="mt-2 flex flex-wrap gap-2"><button className={ghost} onClick={() => refund.mutate({ schoolId: r.schoolId, refundId: r.recordId, action: "approve" })}>Approve</button><button className={ghost} onClick={() => refund.mutate({ schoolId: r.schoolId, refundId: r.recordId, action: "reject" })}>Reject</button><button className={ghost} onClick={() => refund.mutate({ schoolId: r.schoolId, refundId: r.recordId, action: "record", externalReference: f.refundRef || undefined })}>Record manual refund</button></div></li>)}</ul>
          <input aria-label="Manual refund reference" className={input} placeholder="Manual payout reference after payment outside system" value={f.refundRef ?? ""} onChange={set("refundRef")} />
        </Section>

        <Section id="usage" title="Most used feature" hint="Privacy safe feature names only across all schools. No search text, pupil data, message body or personal content is recorded for usage.">
          <p className="text-sm text-[#40554b]">{data.usage.totalEvents} usage events recorded.</p>
          <ul className="grid gap-2">{data.usage.mostUsed.map((u: any, i: number) => <li key={u.feature} className="flex flex-wrap justify-between gap-2 rounded-lg bg-[#f7faf7] p-3 text-sm"><span>{i + 1}. {u.feature.replaceAll("_", " ")}</span><strong>{u.count}</strong></li>)}{!data.usage.mostUsed.length && <li className="text-sm text-[#68776e]">No usage event yet. Opening Platform Admin records the first feature event.</li>}</ul>
          <h3 className="font-bold">Delete user with approval</h3>
          <p className={note}>{data.gates.deletion}</p>
          <ul className="grid gap-2 text-sm">{data.deletions.slice(0, 20).map((d: any) => <li key={`${d.schoolId}:${d.recordId}`} className="min-w-0 rounded-lg bg-[#f7faf7] p-3"><p className="break-words">{d.schoolName} · user #{d.targetUserId} · {d.status}</p><p className="break-all text-xs text-[#68776e]">{d.recordId}</p><div className="mt-2 flex flex-wrap gap-2"><button className={ghost} onClick={() => deletion.mutate({ schoolId: d.schoolId, requestId: d.recordId, action: "approve" })}>Approve</button><button className={ghost} onClick={() => deletion.mutate({ schoolId: d.schoolId, requestId: d.recordId, action: "reject" })}>Reject</button><button className={danger} disabled={f.deleteConfirm !== "DELETE"} onClick={() => deletion.mutate({ schoolId: d.schoolId, requestId: d.recordId, action: "execute", confirmation: f.deleteConfirm })}>Execute anonymisation</button></div></li>)}{!data.deletions.length && <li className="text-sm text-[#68776e]">No deletion request.</li>}</ul>
          <input aria-label="Type DELETE to confirm" className={input} placeholder="Type DELETE to confirm execution" value={f.deleteConfirm ?? ""} onChange={set("deleteConfirm")} />
        </Section>

        <Section id="errors" title="Error logs" hint="Automation failures, failed messages and security denials across all schools. Resolve with a note.">
          <input aria-label="Error resolution note" className={input} placeholder="Resolution note" value={f.errorNote ?? ""} onChange={set("errorNote")} />
          <ul className="grid gap-2">{data.errors.slice(0, 40).map((e: any) => <li key={`${e.schoolId}:${e.id}`} className="min-w-0 rounded-lg bg-[#f7faf7] p-3 text-sm"><p className="break-words font-bold">{e.title}</p><p className="mt-1 break-words text-xs text-[#68776e]">{e.schoolName} · {e.source} · {e.status} · {when(e.occurredAt)} · {e.detail}</p>{e.status === "open" && <button className={`${ghost} mt-2`} onClick={() => resolveError.mutate({ schoolId: e.schoolId, errorId: e.id, note: f.errorNote || "Reviewed in Platform Admin" })}>Resolve error</button>}</li>)}{!data.errors.length && <li className="text-sm text-[#68776e]">No error recorded.</li>}</ul>
        </Section>

        <Section id="notify" title="Send notifications" hint={data.gates.broadcast}>
          <select aria-label="Broadcast school" className={input} value={f.broadcastSchoolId ?? ""} onChange={set("broadcastSchoolId")}><option value="">All schools</option>{data.schools.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
          <input aria-label="Broadcast title" className={input} placeholder="Broadcast title" value={f.broadcastTitle ?? ""} onChange={set("broadcastTitle")} />
          <textarea aria-label="Broadcast body" className={input} placeholder="Broadcast message" value={f.broadcastBody ?? ""} onChange={set("broadcastBody")} />
          <div className="grid gap-3 sm:grid-cols-2">
            <select aria-label="Broadcast channel" className={input} value={f.broadcastChannel ?? "in_app"} onChange={set("broadcastChannel")}><option value="in_app">In app now</option><option value="email">Email queue</option><option value="sms">SMS queue</option><option value="whatsapp">WhatsApp queue</option></select>
            <select aria-label="Broadcast audience" className={input} value={f.broadcastAudience ?? "everyone"} onChange={set("broadcastAudience")}><option value="everyone">Everyone</option><option value="staff">Staff</option><option value="students">Students</option><option value="guardians">Guardians</option></select>
          </div>
          <button className={btn} disabled={!f.broadcastTitle || !f.broadcastBody} onClick={() => broadcast.mutate({ schoolId: f.broadcastSchoolId ? Number(f.broadcastSchoolId) : undefined, title: f.broadcastTitle, body: f.broadcastBody, channel: (f.broadcastChannel ?? "in_app") as any, audience: (f.broadcastAudience ?? "everyone") as any })}>Send or queue broadcast</button>
          <ul className="grid gap-2 text-sm">{data.notifications.slice(0, 25).map((n: any) => <li key={n.id} className="break-words rounded-lg bg-[#f7faf7] p-3">{n.schoolName} · {n.subject ?? "School message"} · {n.channel} · {n.audience} · {n.status} · {n.recipientCount} people</li>)}</ul>
        </Section>

        <Section id="support" title="Safe read only support view" hint={data.gates.supportView}>
          {supportView && <div className="rounded-xl border border-[#e8dcbf] bg-[#fff8ec] p-4 text-sm" role="status"><p className="font-bold text-[#805615]">{supportView.banner}</p><p className="mt-2 break-words">{supportView.user.name} · {supportView.user.email ?? "No email"} · {supportView.user.schoolRole} · {supportView.user.status}</p><p className="mt-1 text-xs text-[#68776e]">Signup {when(supportView.user.signupAt)} · last login {when(supportView.user.lastLoginAt)} · consent expires {when(supportView.expiresAt)}</p></div>}
          <ul className="grid gap-2 text-sm">{data.supportConsents.slice(0, 25).map((s: any) => <li key={`${s.schoolId}:${s.recordId}`} className="min-w-0 rounded-lg bg-[#f7faf7] p-3"><p className="break-words">{s.schoolName} · user #{s.targetUserId} · {s.status} · expires {when(s.expiresAt)}</p><p className="break-all text-xs text-[#68776e]">{s.recordId}</p><button className={`${ghost} mt-2`} disabled={s.status !== "granted"} onClick={() => openSupport.mutate({ schoolId: s.schoolId, requestId: s.recordId })}>Open read only support view</button></li>)}{!data.supportConsents.length && <li className="text-sm text-[#68776e]">No support consent request. Request one from the user directory.</li>}</ul>
          <p className="text-xs leading-5 text-[#68776e]">The target user grants, declines or revokes from their own signed in school account. Platform Admin cannot grant consent for them and never logs in as them.</p>
        </Section>

        <Section id="audit" title="Audit trail" hint="Latest security events across all schools, including ban, deletion, refund, broadcast and support view actions.">
          <ul className="grid gap-2 text-sm">{data.audit.slice(0, 40).map((a: any) => <li key={a.id} className="break-words rounded-lg bg-[#f7faf7] p-3">{a.schoolName} · {a.eventType} · {a.targetType} {a.targetId ?? ""} · actor #{a.actorUserId ?? "system"} · {when(a.occurredAt)}</li>)}</ul>
        </Section>
      </div>

      <footer className="rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 text-xs leading-5 text-[#68776e]">
        NSOS admin standard: configured owner only, server gate on every route, all tenants in one place, money split by source, safe consent support view, audit on action, honest provider gates. Replicate this standard across NSOS products after School OS proof.
      </footer>
    </div>
  </main>;
}
