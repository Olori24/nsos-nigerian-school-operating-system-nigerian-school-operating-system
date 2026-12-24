// Pure admin-control decisions. No database, provider, or personal data here.
export const adminFeatures = ["admin_control", "directory", "payments", "refunds", "usage", "errors", "broadcast", "support_view", "operations_plus", "platform_admin"] as const;
export type AdminFeature = (typeof adminFeatures)[number];

const time = (value: Date | string | null | undefined) => {
  if (!value) return null;
  const parsed = value instanceof Date ? value.getTime() : Date.parse(value);
  return Number.isFinite(parsed) ? parsed : null;
};

export function activeWindows(lastSeenValues: Array<Date | string | null | undefined>, now = new Date()) {
  const latest = lastSeenValues.map(time).filter((v): v is number => v !== null).sort((a, b) => b - a)[0] ?? null;
  const age = latest === null ? null : now.getTime() - latest;
  return {
    lastSeenAt: latest === null ? null : new Date(latest).toISOString(),
    today: age !== null && age >= 0 && age <= 24 * 60 * 60 * 1000,
    week: age !== null && age >= 0 && age <= 7 * 24 * 60 * 60 * 1000,
    month: age !== null && age >= 0 && age <= 30 * 24 * 60 * 60 * 1000,
    dormant30: age === null || age > 30 * 24 * 60 * 60 * 1000,
  };
}

export function mostUsedFeatures(events: Array<{ feature: string; occurredAt?: string }>, limit = 8) {
  const counts = new Map<string, { feature: string; count: number; lastUsedAt: string | null }>();
  for (const event of events) {
    if (!(adminFeatures as readonly string[]).includes(event.feature)) continue;
    const current = counts.get(event.feature) ?? { feature: event.feature, count: 0, lastUsedAt: null };
    current.count += 1;
    if (event.occurredAt && (!current.lastUsedAt || event.occurredAt > current.lastUsedAt)) current.lastUsedAt = event.occurredAt;
    counts.set(event.feature, current);
  }
  return Array.from(counts.values()).sort((a, b) => b.count - a.count || a.feature.localeCompare(b.feature)).slice(0, limit);
}

export function refundDecision(input: { paymentAmount: number; alreadyRefunded: number; requestedAmount: number }) {
  const payment = Math.round(input.paymentAmount * 100);
  const prior = Math.round(input.alreadyRefunded * 100);
  const requested = Math.round(input.requestedAmount * 100);
  if (requested <= 0) return { allowed: false, reason: "Refund amount must be above zero.", remaining: Math.max(0, payment - prior) / 100 };
  if (prior + requested > payment) return { allowed: false, reason: "Refund exceeds the unrefunded balance of this payment.", remaining: Math.max(0, payment - prior) / 100 };
  return { allowed: true, reason: "Within the unrefunded payment balance.", remaining: (payment - prior - requested) / 100 };
}

export function refundStatusStep(current: string, action: "approve" | "reject" | "record") {
  if (current === "requested" && action === "approve") return "approved";
  if (current === "requested" && action === "reject") return "rejected";
  if (current === "approved" && action === "record") return "recorded_manual";
  return null;
}

export function supportViewDecision(input: { status: string; expiresAt?: string | null; targetUserId: number; actorUserId: number; now?: Date }) {
  if (input.targetUserId === input.actorUserId) return { allowed: false, reason: "Use your own account view, not a support view of yourself." };
  if (input.status !== "granted") return { allowed: false, reason: "The user has not granted support-view consent." };
  const expiry = time(input.expiresAt);
  if (!expiry || expiry <= (input.now ?? new Date()).getTime()) return { allowed: false, reason: "Support-view consent has expired. Ask the user to grant it again." };
  return { allowed: true, reason: "Consent is active. Read only, banner visible, every open audited." };
}

export function broadcastDelivery(channel: "in_app" | "email" | "sms" | "whatsapp") {
  return channel === "in_app"
    ? { status: "sent" as const, providerRequired: false, note: "Published inside School OS." }
    : { status: "queued" as const, providerRequired: true, note: "Queued only. External sending needs provider credentials, consent and delivery proof." };
}

export function errorInboxItem(input: { source: string; title: string; detail?: string; occurredAt?: string; resolvedIds: string[]; id: string }) {
  return { id: input.id, source: input.source, title: input.title.slice(0, 180), detail: (input.detail ?? "").slice(0, 280), occurredAt: input.occurredAt ?? null, status: input.resolvedIds.includes(input.id) ? "resolved" as const : "open" as const };
}

export function directoryMatches(user: { name?: string | null; email?: string | null; role: string; status: string }, query: string) {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  return [user.name ?? "", user.email ?? "", user.role, user.status].some(value => value.toLowerCase().includes(needle));
}
