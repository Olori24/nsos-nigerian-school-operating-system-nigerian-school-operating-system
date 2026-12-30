import { trpc } from "@/lib/trpc";
import { friendlyErrorMessage } from "@/lib/friendlyError";
import { CheckCircle2, Copy, ExternalLink, MessageCircle, ShieldCheck, SkipForward, Users } from "@/components/icons";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const templates = [
  { key: "fee_reminder", label: "Fee reminder", needs: "amount" },
  { key: "result_ready", label: "Results ready", needs: "" },
  { key: "absence_alert", label: "Absence alert", needs: "" },
  { key: "closing_notice", label: "Closing notice", needs: "detail" },
  { key: "pickup_alert", label: "Pickup alert", needs: "" },
  { key: "general_notice", label: "General notice", needs: "detail" },
] as const;
type TemplateKey = (typeof templates)[number]["key"];
const input = "h-10 w-full rounded-lg border border-[#d8e5dc] bg-white px-3 text-sm text-[#17221c] outline-none focus:border-[#0f5c4f]";
const consentBadge: Record<string, string> = {
  consented: "bg-[#e6f5e9] text-[#176145]",
  opted_out: "bg-[#fff0ee] text-[#a2443a]",
  not_recorded: "bg-[#fff3dd] text-[#855d15]",
};
const consentLabel: Record<string, string> = { consented: "Consent yes", opted_out: "Opted out", not_recorded: "No consent yet" };

export function WhatsAppDesk({ schoolId }: { schoolId: number }) {
  const desk = trpc.nsos.communications.whatsappDesk.useQuery({ schoolId });
  const [template, setTemplate] = useState<TemplateKey>("fee_reminder");
  const [amount, setAmount] = useState("");
  const [detail, setDetail] = useState("");
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [search, setSearch] = useState("");
  const refresh = () => desk.refetch();
  const consent = trpc.nsos.communications.whatsappConsent.useMutation({ onSuccess: () => { toast.success("Consent recorded."); refresh(); }, onError: e => toast.error(friendlyErrorMessage(e)) });
  const queue = trpc.nsos.communications.whatsappQueue.useMutation({
    onSuccess: r => {
      toast.success(`${r.queued.length} queued for manual sending. ${r.skipped.length} skipped. Nothing sent yet.`);
      setSelected(new Set());
      refresh();
    },
    onError: e => toast.error(friendlyErrorMessage(e)),
  });
  const mark = trpc.nsos.communications.whatsappMark.useMutation({ onSuccess: () => refresh(), onError: e => toast.error(friendlyErrorMessage(e)) });
  const guardians = useMemo(() => (desk.data?.guardians ?? []).filter(g => `${g.name} ${g.students.join(" ")} ${g.phone ?? ""}`.toLowerCase().includes(search.toLowerCase())), [desk.data, search]);
  const summary = desk.data?.summary;
  const activeTemplate = templates.find(t => t.key === template)!;
  const toggle = (id: number) => setSelected(prev => { const next = new Set(prev); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const selectConsented = () => setSelected(new Set((desk.data?.guardians ?? []).filter(g => g.consent === "consented" && g.phoneValid).map(g => g.id)));

  return (
    <section className="overflow-hidden rounded-[1.3rem] border border-[#b9dfc4] bg-white shadow-[0_10px_28px_rgba(25,58,42,.05)]">
      <div className="bg-[linear-gradient(120deg,#073e35,#0e604f)] p-5 text-white sm:p-6">
        <div className="flex items-center gap-2"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#d9fae9] text-[#075141]"><MessageCircle className="h-5 w-5" /></span><p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[#c8f0d9]">Parent WhatsApp desk</p></div>
        <h3 className="mt-3 text-xl font-black">Message parents on WhatsApp. No app install for them.</h3>
        <p className="mt-1 max-w-2xl text-xs leading-5 text-[#c8e8d9]">Consent checked queue with ready templates for fees, results, absence and closing. You open WhatsApp, send, then mark sent. Nothing sends automatically.</p>
        {summary && <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat label="Parents" value={summary.guardians} />
          <Stat label="Consent yes" value={summary.consented} />
          <Stat label="Waiting in queue" value={summary.queued} />
          <Stat label="Sent by staff" value={summary.sentManual} />
        </div>}
      </div>

      <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-2">
        <div>
          <p className="flex items-center gap-1.5 text-sm font-bold text-[#294a3c]"><Users className="h-4 w-4" /> 1. Pick parents and template</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <select aria-label="Message template" className={input} value={template} onChange={e => setTemplate(e.target.value as TemplateKey)}>
              {templates.map(t => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
            <input aria-label="Search parents" className={input} placeholder="Search parent, pupil or phone" value={search} onChange={e => setSearch(e.target.value)} />
            {activeTemplate.needs === "amount" && <input aria-label="Amount outstanding" className={`${input} sm:col-span-2`} placeholder="Amount, e.g. NGN 25,000" value={amount} onChange={e => setAmount(e.target.value)} />}
            {activeTemplate.needs === "detail" && <input aria-label="Notice detail" className={`${input} sm:col-span-2`} placeholder={template === "closing_notice" ? "Closing date, e.g. Friday 19 December" : "Write the notice"} value={detail} onChange={e => setDetail(e.target.value)} />}
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={selectConsented} className="rounded-lg bg-[#eaf6ee] px-3 py-2 text-[11px] font-extrabold text-[#176145]">Select all with consent</button>
            <button type="button" onClick={() => setSelected(new Set())} className="rounded-lg border border-[#d8e5dc] px-3 py-2 text-[11px] font-bold text-[#53695e]">Clear</button>
            <span className="self-center text-[11px] font-bold text-[#53695e]">{selected.size} selected</span>
          </div>
          <div className="mt-3 max-h-80 overflow-y-auto rounded-xl border border-[#e0e9e2]">
            {desk.isLoading ? <p className="p-4 text-xs text-[#718178]">Loading parents...</p> : guardians.length ? guardians.map(g => (
              <div key={g.id} className="flex items-start gap-2.5 border-b border-[#eef3ef] p-3 last:border-0">
                <input type="checkbox" aria-label={`Select ${g.name}`} checked={selected.has(g.id)} onChange={() => toggle(g.id)} className="mt-1 h-4 w-4 accent-[#0f5c4f]" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-[#2d4439]">{g.name} <span className="font-medium text-[#718178]">· {g.relationship}</span></p>
                  <p className="truncate text-[10px] text-[#718178]">{g.students.join(", ") || "No pupil linked"} · {g.phone ?? "No phone"}{g.phone && !g.phoneValid ? " (check number)" : ""}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${consentBadge[g.consent]}`}>{consentLabel[g.consent]}</span>
                    {g.consent !== "consented" && <button type="button" disabled={consent.isPending} onClick={() => consent.mutate({ schoolId, guardianId: g.id, consent: true, optedOut: false })} className="text-[10px] font-extrabold text-[#176145] underline-offset-2 hover:underline">Record consent</button>}
                    {g.consent !== "opted_out" && <button type="button" disabled={consent.isPending} onClick={() => consent.mutate({ schoolId, guardianId: g.id, consent: false, optedOut: true })} className="text-[10px] font-bold text-[#a2443a] underline-offset-2 hover:underline">Opt out</button>}
                  </div>
                </div>
              </div>
            )) : <p className="p-4 text-xs leading-5 text-[#718178]">No parents yet. Import pupils and parents from Students, then they appear here.</p>}
          </div>
          <button type="button" disabled={!selected.size || queue.isPending || (activeTemplate.needs === "amount" && !amount.trim()) || (activeTemplate.needs === "detail" && !detail.trim())} onClick={() => queue.mutate({ schoolId, guardianIds: Array.from(selected), template, amount: amount.trim() || undefined, detail: detail.trim() || undefined })} className="mt-3 w-full rounded-xl bg-[#0e604f] px-4 py-3 text-xs font-extrabold text-white transition hover:bg-[#094b3e] disabled:cursor-not-allowed disabled:opacity-50">
            {queue.isPending ? "Queueing..." : `Queue ${selected.size || ""} message${selected.size === 1 ? "" : "s"} for manual sending`}
          </button>
          <p className="mt-2 flex gap-1.5 text-[10px] leading-4 text-[#718178]"><ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0" /> Parents without consent, opted out, or with a bad number are skipped with the reason shown. Duplicates already waiting are skipped too.</p>
        </div>

        <div>
          <p className="flex items-center gap-1.5 text-sm font-bold text-[#294a3c]"><CheckCircle2 className="h-4 w-4" /> 2. Send from the queue</p>
          <div className="mt-3 grid max-h-[32rem] gap-2 overflow-y-auto pr-1">
            {desk.data?.queue.length ? desk.data.queue.map(item => (
              <div key={item.messageId} className="rounded-xl border border-[#e0e9e2] bg-[#fbfdfb] p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#2d4439]">{item.guardianName}</p>
                  <span className={`rounded-full px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wide ${item.status === "queued" ? "bg-[#fff3dd] text-[#855d15]" : item.status === "sent_manual" ? "bg-[#e6f5e9] text-[#176145]" : "bg-[#f1f3f1] text-[#5e7065]"}`}>{item.status.replaceAll("_", " ")}</span>
                </div>
                <p className="mt-1.5 text-[11px] leading-4 text-[#53695e]">{item.body}</p>
                {item.status === "queued" && <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {item.link && <a href={item.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-lg bg-[#128c4a] px-2.5 py-2 text-[10px] font-extrabold text-white"><ExternalLink className="h-3 w-3" /> Open WhatsApp</a>}
                  <button type="button" onClick={() => { navigator.clipboard?.writeText(item.body); toast.success("Message copied."); }} className="inline-flex items-center gap-1 rounded-lg border border-[#d8e5dc] px-2.5 py-2 text-[10px] font-bold text-[#53695e]"><Copy className="h-3 w-3" /> Copy</button>
                  <button type="button" disabled={mark.isPending} onClick={() => mark.mutate({ schoolId, messageId: item.messageId, action: "sent_manual" })} className="inline-flex items-center gap-1 rounded-lg bg-[#eaf6ee] px-2.5 py-2 text-[10px] font-extrabold text-[#176145]"><CheckCircle2 className="h-3 w-3" /> Mark sent</button>
                  <button type="button" disabled={mark.isPending} onClick={() => mark.mutate({ schoolId, messageId: item.messageId, action: "skipped" })} className="inline-flex items-center gap-1 rounded-lg border border-[#d8e5dc] px-2.5 py-2 text-[10px] font-bold text-[#53695e]"><SkipForward className="h-3 w-3" /> Skip</button>
                </div>}
              </div>
            )) : <p className="rounded-xl border border-dashed border-[#d6e4da] p-4 text-xs leading-5 text-[#718178]">Queue is empty. Pick parents on the left and queue a template. Each message then waits here until staff send and mark it.</p>}
          </div>
          <p className="mt-2 text-[10px] leading-4 text-[#718178]">Delivery log: every queued, sent and skipped message stays recorded here with its exact text. Live WhatsApp API sending comes later only with approval and a cost cap.</p>
        </div>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return <div className="rounded-xl border border-white/15 bg-black/10 p-3"><p className="text-lg font-black">{value}</p><p className="text-[9px] font-extrabold uppercase tracking-[.1em] text-[#c8e8d9]">{label}</p></div>;
}
