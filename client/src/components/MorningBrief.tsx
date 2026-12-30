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
  description: "Owner morning hero with attention priorities and headline numbers.",
  props: z.object({
    schoolName: z.string(),
    dateLabel: z.string(),
    headline: z.string(),
    priorities: z.array(z.string()),
    collected: z.string(),
    outstanding: z.string(),
    absent: z.string(),
    queued: z.string(),
    collectionRate: z.number(),
    registerRate: z.number(),
  }),
  component: ({ props }) => (
    <section className="premium-hero rounded-lg p-5 sm:p-8">
      <div className="relative z-10">
        <p className="text-sm text-[#c9d5ec]">Morning Brief · {props.dateLabel}</p>
        <h2 className="mt-4 max-w-2xl text-2xl font-semibold leading-tight">{props.schoolName}</h2>
        <p className="mt-2 max-w-2xl text-lg font-semibold leading-7">{props.headline}</p>
        <ol className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {props.priorities.map((item, index) => (
            <li key={item} className="flex min-h-12 items-center gap-3 border-l-2 border-white/40 px-4 py-2 text-sm font-semibold leading-6"><span className="text-[#c9d5ec]">{index + 1}.</span>{item}</li>
          ))}
        </ol>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Fees collected", props.collected, `${props.collectionRate}% collected`],
            ["Fees outstanding", props.outstanding, "Needs follow up"],
            ["Absent today", props.absent, `${props.registerRate}% register marked`],
            ["WhatsApp waiting", props.queued, "Staff send by hand"],
          ].map(([label, value, detail]) => (
            <div key={label} className="border-t border-white/20 px-1 py-3">
              <p className="text-xs text-[#c9d5ec]">{label}</p>
              <p className="mt-1 break-words text-xl font-semibold leading-tight text-white">{value}</p>
              <p className="mt-1 text-xs text-[#c9d5ec]">{detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  ),
});

const BriefCard = defineComponent({
  name: "BriefCard",
  description: "One premium attention card with a metric, detail, rows and a navigation intent.",
  props: z.object({
    kicker: z.string(),
    title: z.string(),
    metric: z.string(),
    detail: z.string(),
    rows: z.array(z.string()),
    actionLabel: z.string(),
  }),
  component: ({ props }) => {
    return (
    <section className="premium-card flex h-full flex-col rounded-lg p-5 sm:p-6">
      <p className="premium-eyebrow">{props.kicker}</p>
      <h3 className="mt-1 text-lg font-semibold leading-tight text-[#0b2350] dark:text-white">{props.title}</h3>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-[#0b2350] dark:text-white">{props.metric}</p>
      <p className="mt-2 text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">{props.detail}</p>
      <ul className="mt-4 space-y-2">
        {props.rows.map(row => (
          <li key={row} className="border-t border-[#e5e0d2] py-2.5 text-sm leading-5 text-[#0b2350] dark:border-[#2c4774] dark:text-white">{row}</li>
        ))}
      </ul>
      <div className="mt-auto"><IntentButton label={props.actionLabel} /></div>
    </section>
    );
  },
});

const FeeRecoveryCard = defineComponent({
  name: "FeeRecoveryCard",
  description: "Registered OpenUI fee recovery card with live collection ring and debtor rows.",
  props: z.object({
    collected: z.string(),
    outstanding: z.string(),
    overdue: z.string(),
    collectionRate: z.number(),
    rows: z.array(z.string()),
    actionLabel: z.string(),
  }),
  component: ({ props }) => (
    <section className="premium-card flex h-full flex-col overflow-hidden rounded-lg">
      <div className="premium-hero p-5 sm:p-6">
        <div className="relative z-10">
          <p className="text-sm text-[#c9d5ec]">Fee recovery · total collected</p>
          <p className="mt-1 break-words text-4xl font-semibold tracking-tight">{props.collected}</p>
          <p className="mt-2 text-sm text-[#c9d5ec]">{props.collectionRate}% of billed fees</p>
          <div className="premium-progress mt-4 h-2 bg-white/15" role="progressbar" aria-valuenow={props.collectionRate} aria-valuemin={0} aria-valuemax={100} aria-label={`${props.collectionRate} percent collected`}><span style={{ width: `${Math.max(0, Math.min(100, props.collectionRate))}%` }} /></div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="border-t border-[#e5e0d2] py-3 dark:border-[#2c4774]"><p className="text-xs text-[#4d6076] dark:text-[#c9d5ec]">Outstanding</p><p className="mt-1 break-words font-semibold text-[#0b2350] dark:text-white">{props.outstanding}</p></div>
          <div className="border-t border-[#e5e0d2] py-3 dark:border-[#2c4774]"><p className="text-xs text-[#8a3324] dark:text-[#fda4af]">Overdue</p><p className="mt-1 break-words font-semibold text-[#8a3324] dark:text-[#fda4af]">{props.overdue}</p></div>
        </div>
        <ul className="mt-4 space-y-2">
          {props.rows.map(row => <li key={row} className="border-t border-[#e5e0d2] py-2.5 text-sm leading-5 text-[#0b2350] dark:border-[#2c4774] dark:text-white">{row}</li>)}
        </ul>
        <div className="mt-auto"><IntentButton label={props.actionLabel} /></div>
      </div>
    </section>
  ),
});

const MorningBriefPanel = defineComponent({
  name: "MorningBriefPanel",
  description: "Root panel holding the hero and attention cards.",
  props: z.object({ children: z.array(z.union([BriefHero.ref, FeeRecoveryCard.ref, BriefCard.ref])) }),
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

const library = createLibrary({ root: "MorningBriefPanel", components: [MorningBriefPanel, BriefHero, FeeRecoveryCard, BriefCard] });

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
        <p className="premium-eyebrow">Owner Morning Brief</p>
        <h2 className="mt-1 text-xl font-semibold text-[#0b2350] dark:text-white">Your brief could not load safely.</h2>
        <p className="mt-1 text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">No numbers are shown rather than wrong numbers. Open Fees, Attendance or Communications below, or refresh.</p>
      </section>
    );
  }
  return (
    <section aria-label="Owner Morning Brief">
      <MorningBriefCards program={program} onNavigate={onNavigate} onParserError={() => setParserFailed(true)} />
      <p className="mt-3 text-[11px] font-semibold text-[#4d6076] dark:text-[#c9d5ec]">Live school numbers only. Cards open existing staff screens, nothing sends, publishes or posts money from the brief.</p>
    </section>
  );
}
