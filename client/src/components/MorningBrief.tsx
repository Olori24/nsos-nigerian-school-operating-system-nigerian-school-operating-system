import { trpc } from "@/lib/trpc";
import { buildMorningBriefProgram, morningBriefIntents, type MorningBriefIntent } from "@shared/morningBriefCore";
import { Renderer, createLibrary, defineComponent, useTriggerAction } from "@openuidev/react-lang";
import { ArrowRight, CalendarDays, MessageCircle, Sparkles, Sun, Trophy, WalletCards } from "@/components/icons";
import React, { useMemo, useState } from "react";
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
      className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0b2350] px-5 text-sm font-extrabold text-white shadow-[0_12px_28px_rgba(11,35,80,.22)] transition hover:bg-[#12315f] focus:outline-none focus:ring-2 focus:ring-[#d8b45a] dark:bg-[#f0cd78] dark:text-[#0b2350] dark:hover:bg-[#d8b45a]"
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
    <section className="premium-hero rounded-[1.75rem] p-5 sm:p-8">
      <div className="relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.24em] text-[#f0cd78]">
            <Sun className="h-4 w-4" aria-hidden="true" /> Morning Brief
          </p>
          <p className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-[11px] font-bold text-white"><CalendarDays className="h-3.5 w-3.5 text-[#6ee7b7]" aria-hidden="true" />{props.dateLabel}</p>
        </div>
        <p className="mt-6 text-[10px] font-extrabold uppercase tracking-[.24em] text-[#f0cd78]">Good morning</p>
        <h2 className="display-face mt-1 max-w-2xl text-4xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-5xl">{props.schoolName}</h2>
        <p className="mt-3 max-w-2xl text-base font-semibold leading-7 text-[#dbeafe]">{props.headline}</p>
        <div className="premium-gold-rule mt-5" aria-hidden="true" />
        <ol className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {props.priorities.map((item, index) => (
            <li key={item} className="flex min-h-14 items-center gap-3 rounded-2xl border border-white/12 bg-white/[.08] px-4 py-3 text-sm font-semibold leading-6 backdrop-blur">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[#f0cd78] text-[11px] font-black text-[#0b2350]">{index + 1}</span>
              {item}
            </li>
          ))}
        </ol>
        <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Fees collected", props.collected, `${props.collectionRate}% collected`],
            ["Fees outstanding", props.outstanding, "Needs follow up"],
            ["Absent today", props.absent, `${props.registerRate}% register marked`],
            ["WhatsApp waiting", props.queued, "Staff send by hand"],
          ].map(([label, value, detail]) => (
            <div key={label} className="rounded-2xl border border-white/12 bg-[#07162f]/55 px-4 py-4">
              <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[#c9d5ec]">{label}</p>
              <p className="mt-1 break-words text-xl font-black leading-tight text-white sm:text-2xl">{value}</p>
              <p className="mt-1 text-[11px] font-bold text-[#6ee7b7]">{detail}</p>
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
    const Icon = props.kicker.includes("ABSENCE") ? CalendarDays : props.kicker.includes("WHATSAPP") ? MessageCircle : props.kicker.includes("RESULTS") ? Trophy : Sparkles;
    return (
    <section className="premium-card flex h-full flex-col rounded-[1.6rem] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="premium-eyebrow">{props.kicker}</p>
          <h3 className="display-face mt-2 text-2xl font-semibold leading-tight text-[#0b2350] dark:text-white">{props.title}</h3>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#dff3e8] text-[#0b6b4f] dark:bg-[#0e3a2e] dark:text-[#6ee7b7]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
      </div>
      <p className="mt-4 text-3xl font-black tracking-tight text-[#0b2350] dark:text-[#f0cd78]">{props.metric}</p>
      <p className="mt-2 text-sm leading-6 text-[#4d6076] dark:text-[#c9d5ec]">{props.detail}</p>
      <ul className="mt-4 space-y-2">
        {props.rows.map(row => (
          <li key={row} className="flex items-center gap-2.5 rounded-xl bg-[#fbf8f1] px-3.5 py-2.5 text-[13px] font-semibold leading-5 text-[#24493a] dark:bg-[#12294f] dark:text-[#d9fbe8]"><span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#d8b45a]" aria-hidden="true" />{row}</li>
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
    <section className="premium-card flex h-full flex-col overflow-hidden rounded-[1.6rem]">
      <div className="premium-hero p-5 sm:p-6">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-[#f0cd78]">Fee Recovery</p>
            <p className="mt-2 text-[11px] font-bold uppercase tracking-[.14em] text-[#c9d5ec]">Total collected</p>
            <p className="mt-1 break-words text-3xl font-black tracking-tight">{props.collected}</p>
            <p className="mt-2 inline-flex rounded-full bg-[#0b6b4f] px-2.5 py-1 text-[11px] font-extrabold text-white">{props.collectionRate}% of billed fees</p>
          </div>
          <div className="premium-donut h-24 w-24 shrink-0 sm:h-28 sm:w-28" style={{ "--premium-progress": `${props.collectionRate}%` } as React.CSSProperties} role="img" aria-label={`${props.collectionRate} percent collected`}>
            <span className="text-xl font-black">{props.collectionRate}%</span>
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#fbf8f1] p-3.5 dark:bg-[#12294f]"><p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-[#4d6076] dark:text-[#c9d5ec]">Outstanding</p><p className="mt-1 break-words font-black text-[#0b2350] dark:text-white">{props.outstanding}</p></div>
          <div className="rounded-2xl bg-[#fff5f3] p-3.5 dark:bg-[#331a22]"><p className="text-[10px] font-extrabold uppercase tracking-[.13em] text-[#8a3324] dark:text-[#fda4af]">Overdue</p><p className="mt-1 break-words font-black text-[#8a3324] dark:text-[#fda4af]">{props.overdue}</p></div>
        </div>
        <ul className="mt-4 space-y-2">
          {props.rows.map(row => <li key={row} className="flex items-center gap-2.5 rounded-xl border border-[#e5e0d2] px-3.5 py-2.5 text-[13px] font-semibold leading-5 text-[#24493a] dark:border-[#2c4774] dark:text-[#d9fbe8]"><WalletCards className="h-4 w-4 shrink-0 text-[#0b6b4f] dark:text-[#6ee7b7]" aria-hidden="true" />{row}</li>)}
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
    return <section aria-label="Owner Morning Brief" className="premium-hero rounded-[1.6rem] p-6 text-sm font-semibold text-white">Preparing your morning brief...</section>;
  }
  if (!program || parserFailed || cash.error || desk.error || absence.error) {
    return (
      <section aria-label="Owner Morning Brief" className="premium-card rounded-[1.6rem] p-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[.22em] premium-eyebrow">Owner Morning Brief</p>
        <h2 className="mt-2 display-face text-2xl font-semibold text-[#0b2350] dark:text-white">Your brief could not load safely.</h2>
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
