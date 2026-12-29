// Parent WhatsApp desk, manual first. Pure rules only: no provider sending,
// no claim that a queued message was delivered. A person opens WhatsApp,
// sends, then marks it sent so the log stays honest.
export const whatsappDeskTemplates = {
  fee_reminder: "Hello {{guardian}}, a friendly reminder from {{school}}: {{amount}} is outstanding for {{student}}. Reply here if you need help or a payment plan.",
  result_ready: "Hello {{guardian}}, results for {{student}} are ready. Please check the {{school}} parent portal or reply here if you need help opening it.",
  absence_alert: "Hello {{guardian}}, {{student}} was marked absent today at {{school}}. Please reply to confirm {{student}} is safe.",
  closing_notice: "Hello {{guardian}}, {{school}} closes for the term on {{detail}}. {{student}} should come with all books and belongings. Thank you for this term.",
  pickup_alert: "Hello {{guardian}}, {{student}} has been released to the approved person at {{school}}.",
  general_notice: "Hello {{guardian}}, a notice from {{school}}: {{detail}}",
} as const;
export type WhatsappDeskTemplateKey = keyof typeof whatsappDeskTemplates;
export const whatsappDeskTemplateKeys = Object.keys(whatsappDeskTemplates) as WhatsappDeskTemplateKey[];

export function renderWhatsappTemplate(key: WhatsappDeskTemplateKey, vars: Record<string, string>) {
  return whatsappDeskTemplates[key].replace(/\{\{(\w+)\}\}/g, (_, name: string) => (vars[name]?.trim() ? vars[name].trim() : `[${name}]`));
}

/** Normalise a phone number for a wa.me link. Nigerian local 0803... becomes 234803... */
export function normalizeWhatsappPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  digits = digits.replace(/\D/g, "");
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (/^0[789]\d{9}$/.test(digits)) digits = `234${digits.slice(1)}`;
  if (!/^\d{10,15}$/.test(digits)) return null;
  if (digits.startsWith("0")) return null;
  return digits;
}

export function whatsappLink(phone: string | null | undefined, body: string): string | null {
  const normalized = normalizeWhatsappPhone(phone);
  if (!normalized) return null;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(body)}`;
}

export type ConsentState = "consented" | "opted_out" | "not_recorded";
export function consentState(record: { consent?: unknown; optedOut?: unknown } | null | undefined): ConsentState {
  if (!record) return "not_recorded";
  if (record.optedOut) return "opted_out";
  return record.consent ? "consented" : "not_recorded";
}

export type QueueSkipReason = "opted_out" | "no_consent" | "no_valid_phone" | "already_queued";
export function queueDecision(input: { consent: ConsentState; phone: string | null | undefined; alreadyQueued: boolean }): { queue: true } | { queue: false; reason: QueueSkipReason } {
  if (input.consent === "opted_out") return { queue: false, reason: "opted_out" };
  if (input.consent !== "consented") return { queue: false, reason: "no_consent" };
  if (!normalizeWhatsappPhone(input.phone)) return { queue: false, reason: "no_valid_phone" };
  if (input.alreadyQueued) return { queue: false, reason: "already_queued" };
  return { queue: true };
}

export type DeskQueueStatus = "queued" | "sent_manual" | "skipped" | "failed";
export function canMarkQueueItem(current: string, action: "sent_manual" | "skipped") {
  return current === "queued" && (action === "sent_manual" || action === "skipped");
}

export function deskSummary(input: { guardians: { consent: ConsentState; phone: string | null }[]; queue: { status: string }[] }) {
  return {
    guardians: input.guardians.length,
    consented: input.guardians.filter(g => g.consent === "consented").length,
    optedOut: input.guardians.filter(g => g.consent === "opted_out").length,
    noConsent: input.guardians.filter(g => g.consent === "not_recorded").length,
    noValidPhone: input.guardians.filter(g => !normalizeWhatsappPhone(g.phone)).length,
    queued: input.queue.filter(q => q.status === "queued").length,
    sentManual: input.queue.filter(q => q.status === "sent_manual").length,
    skipped: input.queue.filter(q => q.status === "skipped").length,
  };
}
