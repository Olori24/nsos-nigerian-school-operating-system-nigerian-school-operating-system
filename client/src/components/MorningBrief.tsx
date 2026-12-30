import { trpc } from "@/lib/trpc";
import { buildMorningBriefProgram, morningBriefIntents, type MorningBriefIntent } from "@shared/morningBriefCore";
import { Renderer, createLibrary, defineComponent, useTriggerAction } from "@openuidev/react-lang";
import { ArrowRight } from "@/components/icons";
import { useMemo, useState } from "react";
import { z } from "zod/v4";

/**
 * Owner Morning Brief: OpenUI cards over live school scoped data.
 * The program is built in code from server numbers, never by a model,
 * so amounts cannot be invented. Any parser error hides the cards and
 * shows a plain fallback. Buttons only navigate to existing screens.
 */

function IntentButton({ label }: { label: string }) {
  const trigger = useTriggerAction();
  return (
    <button
      type="button"
      onClick={() => trigger(label)}
      className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-md bg-[#0b6b4f] px-5 text-sm font-semibold text-white hover:bg-[#084f3a]"
    >
      {label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

const BriefHero = defineComponent({
  name: "BriefHero",
  description: "Principal Morning Brief. One focal amount, one action, then a short attention ledger.",
  props: z.object({
    schoolName: z.string(),
    dateLabel: z.string(),
    headline: z.string(),
    collected: z.string(),
    collectionRate: z.number(),
    owing: z.string(),
    attention: z.array(z.string()),
    actionLabel: z.string(),
  }),
  component: ({ props }) => (
    <section className="overflow-hidden rounded-lg border border-[#c6d1e3] bg-white dark:border-[#2c4774] dark:bg-[#0d2247]">
      <div className="premium-hero p-5 sm:p-8">
        <div className="relative z-10">
          <p className="text-sm font-medium text-[#c9d5ec]">Morning Brief · {props.dateLabel}</p>
          <h2 className="mt-2 text-xl font-semibold leading-tight">{props.schoolName}</h2>
          <p className="mt-6 text-sm font-medium text-[#c9d5ec]">Fees collected this term</p>
          <p className="mt-1 break-words text-4xl font-semibold leading-none tracking-tight tabular-nums sm:text-5xl">{props.collected}</p>
          <div className="premium-progress mt-5 h-2 bg-white/15" role="progressbar" aria-valuenow={props.collectionRate} aria-valuemin={0} aria-valuemax={100} aria-label={`${props.collectionRate} percent collected`}><span style={{ width: `${Math.max(0, Math.min(100, props.collectionRate))}%` }} /></div>
          <p className="mt-3 text-base leading-6">{props.collectionRate}% collected. {props.owing}.</p>
          <p className="mt-1 text-sm leading-6 text-[#c9d5ec]">{props.headline}</p>
          <IntentButton label={props.actionLabel} />
        </div>
      </div>
      <div className="p-5 sm:p-6">
        <h3 className="text-base font-semibold text-[#0b2350] dark:text-white">Needs attention</h3>
        <dl className="mt-2">
          {props.attention.map(row => {
            const [label, value] = row.split("|");
            return <div key={row} className="flex min-h-12 items-center justify-between gap-4 border-t border-[#d7deeb] py-2.5 dark:border-[#2c4774]"><dt className="text-sm text-[#4d6076] dark:text-[#c9d5ec]">{label}</dt><dd className="text-right text-sm font-semibold tabular-nums text-[#0b2350] dark:text-white">{value}</dd></div>;
          })}
        </dl>
      </div>
    </section>
  ),
});

function queueCard(name: string, description: string) {
  return defineComponent({
    name,
    description,
    props: z.object({
      kicker: z.string(),
      title: z.string(),
      metric: z.string(),
      detail: z.string(),
      rows: z.array(z.string()),
      actionLabel: z.string(),
    }),
    component: ({ props }) => (
      <section className="premium-card flex h-full flex-col rounded-lg p-5 sm:p-6">
        <p className="text-sm font-semibold text-[#0b6b4f] dark:text-[#6ee7b7]">{props.kicker}</p>
        <h3 className="mt-1 text-lg font-semibold leading-snug text-[#0b2350] dark:text-white">{props.title}</h3>
        <p className="mt-4 text-3xl font-semibold leading-none tracking-tight tabular-nums text-[#0b2350] dark:text-white">{props.metric}</p>
        <p className="mt-3 text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">{props.detail}</p>
        <dl className="mt-4">
          {props.rows.map(row => {
            const [label, value] = row.split("|");
            return <div key={row} className="flex min-h-11 items-center justify-between gap-4 border-t border-[#d7deeb] py-2 dark:border-[#2c4774]"><dt className="text-sm text-[#4d6076] dark:text-[#c9d5ec]">{label}</dt><dd className="text-right text-sm font-semibold tabular-nums text-[#0b2350] dark:text-white">{value}</dd></div>;
          })}
        </dl>
        <div className="mt-auto"><IntentButton label={props.actionLabel} /></div>
      </section>
    ),
  });
}

const AbsenceQueueCard = queueCard("AbsenceQueueCard", "Absence queue with register state and one navigation intent.");
const ParentDeskCard = queueCard("ParentDeskCard", "Parent WhatsApp desk queue, staff send by hand.");
const ResultsReadinessCard = queueCard("ResultsReadinessCard", "Results readiness, missing scores block publishing.");

const FeeRecoveryCard = defineComponent({
  name: "FeeRecoveryCard",
  description: "Ledger treatment for fees. Collected, outstanding and overdue as plain ledger rows.",
  props: z.object({
    collected: z.string(),
    outstanding: z.string(),
    overdue: z.string(),
    rows: z.array(z.string()),
    actionLabel: z.string(),
  }),
  component: ({ props }) => (
    <section className="premium-card flex h-full flex-col rounded-lg border-t-4 border-t-[#0b2350] p-5 dark:border-t-white sm:p-6">
      <p className="text-sm font-semibold text-[#0b6b4f] dark:text-[#6ee7b7]">Fees ledger</p>
      <h3 className="mt-1 text-lg font-semibold leading-snug text-[#0b2350] dark:text-white">Where the money stands</h3>
      <dl className="mt-4">
        {[["Collected", props.collected], ["Outstanding", props.outstanding], ["Overdue", props.overdue]].map(([label, value]) => (
          <div key={label} className="flex min-h-12 items-center justify-between gap-4 border-t border-[#d7deeb] py-2.5 dark:border-[#2c4774]">
            <dt className="text-sm text-[#4d6076] dark:text-[#c9d5ec]">{label}</dt>
            <dd className={`text-right font-semibold tabular-nums ${label === "Overdue" ? "text-[#8a3324] dark:text-[#fda4af]" : "text-[#0b2350] dark:text-white"}`}>{value}</dd>
          </div>
        ))}
      </dl>
      <h4 className="mt-5 text-sm font-semibold text-[#0b2350] dark:text-white">Largest balances</h4>
      <ul className="mt-1">
        {props.rows.map(row => <li key={row} className="border-t border-[#d7deeb] py-2.5 text-sm leading-5 tabular-nums text-[#0b2350] dark:border-[#2c4774] dark:text-white">{row}</li>)}
      </ul>
      <div className="mt-auto"><IntentButton label={props.actionLabel} /></div>
    </section>
  ),
});

const MorningBriefPanel = defineComponent({
  name: "MorningBriefPanel",
  description: "Root panel holding the hero and attention cards.",
  props: z.object({ children: z.array(z.union([BriefHero.ref, FeeRecoveryCard.ref, AbsenceQueueCard.ref, ParentDeskCard.ref, ResultsReadinessCard.ref])) }),
  component: ({ props, renderNode }) => {
    const [hero, ...cards] = props.children;
    return (
      <div>
        {renderNode([hero])}
        <div className="mt-4 grid gap-4 md:grid-cols-2">{renderNode(cards)}</div>
      </div>
    );
  },
});

const library = createLibrary({ root: "MorningBriefPanel", components: [MorningBriefPanel, BriefHero, FeeRecoveryCard, AbsenceQueueCard, ParentDeskCard, ResultsReadinessCard] });

export function MorningBriefCards({ program, onNavigate, onParserError }: {
  program: string;
  onNavigate: (view: "finance" | "attendance" | "communications" | "results") => void;
  onParserError?: () => void;
}) {
  return (
    <Renderer
      response={program}
      library={library}
      onError={errors => { if (errors?.length) onParserError?.(); }}
      onAction={event => {
        const label = event.humanFriendlyMessage as MorningBriefIntent;
        const view = morningBriefIntents[label];
        if (view) onNavigate(view);
      }}
    />
  );
}

export function MorningBrief({ schoolId, schoolName, academics, onNavigate }: {
  schoolId: number;
  schoolName: string;
  academics?: any;
  onNavigate: (view: "finance" | "attendance" | "communications" | "results") => void;
}) {
  const cash = trpc.nsos.cashAssurance.list.useQuery({ schoolId });
  const desk = trpc.nsos.communications.whatsappDesk.useQuery({ schoolId });
  const absence = trpc.nsos.attendance.absenceAlertOverview.useQuery({ schoolId, date: undefined });
  const [parserFailed, setParserFailed] = useState(false);

  const program = useMemo(() => {
    const centre = cash.data?.debtorCentre;
    const summary = desk.data?.summary;
    const abs = absence.data;
    if (!centre || !summary || !abs) return null;
    return buildMorningBriefProgram({
      schoolName,
      dateLabel: abs.dateLabel,
      fees: {
        collected: centre.summary.collected,
        outstanding: centre.summary.outstanding,
        overdue: centre.summary.overdue,
        collectionRate: centre.summary.collectionRate,
        debtorCount: centre.summary.debtorCount,
        defaultersTodayCount: centre.summary.defaultersTodayCount,
        topDebtors: centre.debtors.slice(0, 3).map((d: any) => ({
          name: d.name, className: d.className, outstanding: d.outstanding, overdueDays: d.overdueDays,
        })),
      },
      absence: {
        absentPupils: abs.absentPupils,
        readyToQueue: abs.readyToQueue,
        alreadyQueued: abs.alreadyQueued,
        unmarked: abs.register.unmarked,
        marked: abs.register.marked,
        enrolled: abs.register.enrolled,
        beforeNine: abs.window.beforeNine,
        minutesToNine: abs.window.minutesToNine,
      },
      whatsapp: {
        guardians: summary.guardians,
        consented: summary.consented,
        queued: summary.queued,
        sentManual: summary.sentManual,
        noConsent: summary.noConsent,
      },
      results: {
        termCount: academics?.terms?.length ?? 0,
        classCount: academics?.classes?.length ?? 0,
      },
    });
  }, [cash.data, desk.data, absence.data, schoolName, academics]);

  if (cash.isLoading || desk.isLoading || absence.isLoading) {
    return <section aria-label="Owner Morning Brief" className="premium-hero rounded-lg p-6 text-sm font-semibold text-white">Preparing your morning brief...</section>;
  }
  if (!program || parserFailed || cash.error || desk.error || absence.error) {
    return (
      <section aria-label="Owner Morning Brief" className="premium-card rounded-lg p-6">
        <p className="premium-eyebrow">Morning Brief</p>
        <h2 className="mt-1 text-xl font-semibold text-[#0b2350] dark:text-white">Your brief could not load safely.</h2>
        <p className="mt-1 text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">No numbers are shown rather than wrong numbers. Open Fees, Attendance or Communications below, or refresh.</p>
      </section>
    );
  }
  return (
    <section aria-label="Owner Morning Brief">
      <MorningBriefCards program={program} onNavigate={onNavigate} onParserError={() => setParserFailed(true)} />
      <p className="mt-3 text-[11px] font-semibold text-[#4d6076] dark:text-[#c9d5ec]">Live school numbers only. Opening a card sends nothing, publishes nothing and posts no money.</p>
    </section>
  );
}
