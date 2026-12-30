/**
 * Owner Morning Brief for School OS, rendered with OpenUI cards.
 * Server data in, card program out. No model writes this program yet:
 * every amount, name and count below comes from school scoped queries,
 * so the brief can never invent a balance or a pupil.
 * Buttons only navigate to existing staff approved screens.
 * Nothing here sends a message, publishes results, or posts money.
 */

export type MorningBriefInput = {
  schoolName: string;
  dateLabel: string;
  fees: {
    collected: number;
    outstanding: number;
    overdue: number;
    collectionRate: number;
    debtorCount: number;
    defaultersTodayCount: number;
    topDebtors: { name: string; className: string; outstanding: number; overdueDays: number }[];
  };
  absence: {
    absentPupils: number;
    readyToQueue: number;
    alreadyQueued: number;
    unmarked: number;
    marked: number;
    enrolled: number;
    beforeNine: boolean;
    minutesToNine: number;
  };
  whatsapp: {
    guardians: number;
    consented: number;
    queued: number;
    sentManual: number;
    noConsent: number;
  };
  results: {
    termCount: number;
    classCount: number;
  };
};

export const morningBriefIntents = {
  "Open fee debtor centre": "finance",
  "Open absence alert": "attendance",
  "Open WhatsApp desk": "communications",
  "Open one click results": "results",
} as const;

export type MorningBriefIntent = keyof typeof morningBriefIntents;

export function naira(value: number) {
  const safe = Number.isFinite(value) ? value : 0;
  return `NGN ${Math.round(safe).toLocaleString("en-NG")}`;
}

/** Attention items in the order a principal should act, worst first. */
export function morningBriefPriorities(input: MorningBriefInput): string[] {
  const items: string[] = [];
  if (input.absence.unmarked > 0) items.push(`Finish the register: ${input.absence.unmarked} pupils unmarked`);
  if (input.absence.readyToQueue > 0) items.push(`Queue ${input.absence.readyToQueue} absence alerts for parents`);
  if (input.fees.defaultersTodayCount > 0) items.push(`${input.fees.defaultersTodayCount} fee promises or dues land today`);
  if (input.whatsapp.queued > 0) items.push(`Send ${input.whatsapp.queued} queued WhatsApp messages by hand`);
  if (input.fees.overdue > 0) items.push(`${naira(input.fees.overdue)} in fees is overdue`);
  if (!items.length) items.push("Nothing urgent. Register, fees and parent queue are calm");
  return items.slice(0, 4);
}

const q = (value: string) => JSON.stringify(String(value ?? ""));
const list = (values: string[]) => `[${values.map(q).join(", ")}]`;

export function buildMorningBriefProgram(input: MorningBriefInput): string {
  const priorities = morningBriefPriorities(input);
  const feeRows = input.fees.topDebtors.slice(0, 3).map(d =>
    `${d.name} · ${d.className} · ${naira(d.outstanding)}${d.overdueDays > 0 ? ` · ${d.overdueDays} days overdue` : ""}`,
  );
  const absenceDetail = input.absence.enrolled === 0
    ? "No pupils enrolled yet. Import pupils and parents first, then the register drives this card."
    : input.absence.unmarked > 0
      ? `${input.absence.marked} of ${input.absence.enrolled} pupils marked. Unmarked pupils get no alert, so finish the register first.`
      : input.absence.absentPupils === 0
        ? "Register complete and nobody is absent. No parent alert needed today."
        : `${input.absence.absentPupils} absent, ${input.absence.readyToQueue} ready to queue, ${input.absence.alreadyQueued} already queued. Staff send by hand, nothing goes automatically.`;
  const attention = [
    `Absent today|${input.absence.absentPupils} pupils`,
    `Register|${input.absence.marked} of ${input.absence.enrolled} marked`,
    `Parent messages waiting|${input.whatsapp.queued}`,
    `Results|${input.results.termCount && input.results.classCount ? "Check readiness" : "Setup needed"}`,
  ];
  const lines = [
    `root = MorningBriefPanel([hero, fees, absence, whatsapp, results])`,
    `hero = BriefHero(${q(input.schoolName)}, ${q(input.dateLabel)}, ${q(priorities[0])}, ${q(naira(input.fees.collected))}, ${Math.max(0, Math.min(100, Math.round(input.fees.collectionRate)))}, ${q(`${input.fees.debtorCount} families still owe ${naira(input.fees.outstanding)}`)}, ${list(attention)}, "Open fee debtor centre")`,
    `fees = FeeRecoveryCard(${q(naira(input.fees.collected))}, ${q(naira(input.fees.outstanding))}, ${q(naira(input.fees.overdue))}, ${list(feeRows.length ? feeRows : ["No pupil owes anything on issued invoices"])}, "Open fee debtor centre")`,
    `absence = AbsenceQueueCard("Absence", ${q(input.absence.beforeNine ? `${Math.max(0, input.absence.minutesToNine)} minutes to the 9am target` : "Parents should still hear today")}, ${q(`${input.absence.absentPupils} absent`)}, ${q(absenceDetail)}, ${list([`Register marked|${input.absence.marked}/${input.absence.enrolled}`, `Ready to queue|${input.absence.readyToQueue}`, `Already queued|${input.absence.alreadyQueued}`])}, "Open absence alert")`,
    `whatsapp = ParentDeskCard("Parent desk", "WhatsApp, no app install", ${q(`${input.whatsapp.queued} waiting`)}, ${q(`${input.whatsapp.consented} of ${input.whatsapp.guardians} parents consented. Staff open WhatsApp, send by hand, then mark sent.`)}, ${list([`Waiting|${input.whatsapp.queued}`, `Sent by staff|${input.whatsapp.sentManual}`, `Consent still needed|${input.whatsapp.noConsent}`])}, "Open WhatsApp desk")`,
    `results = ResultsReadinessCard("Results", "Publish when every score is in", ${q(input.results.termCount && input.results.classCount ? "Check readiness" : "Setup needed")}, ${q(input.results.termCount && input.results.classCount ? "Missing scores block publishing, so parents never see half results." : "Add a term and classes in Academics first.")}, ${list([`Terms|${input.results.termCount}`, `Classes|${input.results.classCount}`, "Missing scores|Publishing blocked"])}, "Open one click results")`,
  ];
  return lines.join("\n");
}
