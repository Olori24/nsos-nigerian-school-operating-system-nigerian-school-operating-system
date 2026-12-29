import { trpc } from "@/lib/trpc";
import { buildMorningBriefProgram, morningBriefIntents, type MorningBriefIntent } from "@shared/morningBriefCore";
import { Renderer, createLibrary, defineComponent, useTriggerAction } from "@openuidev/react-lang";
import { ArrowRight, Sparkles } from "lucide-react";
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
      className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0b3d33] px-5 text-sm font-extrabold text-[#f3d98b] transition hover:bg-[#0e5042] focus:outline-none focus:ring-2 focus:ring-[#c9a227]"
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
  }),
  component: ({ props }) => (
    <section className="overflow-hidden rounded-[1.6rem] bg-[linear-gradient(125deg,#06231d,#0b3d33_55%,#14532d)] p-6 text-white shadow-[0_24px_50px_rgba(6,35,29,.28)] sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[.22em] text-[#f3d98b]">
          <Sparkles className="h-4 w-4" aria-hidden="true" /> Owner Morning Brief
        </p>
        <p className="text-[11px] font-bold text-white/60">{props.dateLabel}</p>
      </div>
      <h2 className="mt-4 max-w-2xl text-3xl font-black leading-tight sm:text-4xl">Good morning, {props.schoolName}.</h2>
      <p className="mt-2 max-w-2xl text-base font-semibold text-[#f3d98b]">{props.headline}</p>
      <ol className="mt-5 grid gap-2 sm:grid-cols-2">
        {props.priorities.map((item, index) => (
          <li key={item} className="flex gap-3 rounded-2xl bg-white/[.07] px-4 py-3 text-sm font-semibold leading-6">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#f3d98b] text-[11px] font-black text-[#06231d]">{index + 1}</span>
            {item}
          </li>
        ))}
      </ol>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Fees collected", props.collected],
          ["Fees outstanding", props.outstanding],
          ["Absent today", props.absent],
          ["WhatsApp waiting", props.queued],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-white/10 bg-black/20 px-4 py-4">
            <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-white/50">{label}</p>
            <p className="mt-1 break-words text-lg font-black leading-tight text-white sm:text-2xl">{value}</p>
          </div>
        ))}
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
  component: ({ props }) => (
    <section className="flex h-full flex-col rounded-[1.6rem] border border-[#e3e8dd] bg-white p-6 shadow-[0_16px_40px_rgba(20,50,40,.07)]">
      <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-[#9a7b1e]">{props.kicker}</p>
      <h3 className="mt-2 text-lg font-black leading-snug text-[#10231f]">{props.title}</h3>
      <p className="mt-3 text-3xl font-black tracking-tight text-[#0b3d33]">{props.metric}</p>
      <p className="mt-2 text-sm leading-6 text-[#5b6b61]">{props.detail}</p>
      <ul className="mt-4 space-y-2">
        {props.rows.map(row => (
          <li key={row} className="rounded-xl bg-[#f6f8f2] px-3.5 py-2.5 text-[13px] font-semibold leading-5 text-[#24493a]">{row}</li>
        ))}
      </ul>
      <div className="mt-auto"><IntentButton label={props.actionLabel} /></div>
    </section>
  ),
});

const MorningBriefPanel = defineComponent({
  name: "MorningBriefPanel",
  description: "Root panel holding the hero and attention cards.",
  props: z.object({ children: z.array(z.union([BriefHero.ref, BriefCard.ref])) }),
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

const library = createLibrary({ root: "MorningBriefPanel", components: [MorningBriefPanel, BriefHero, BriefCard] });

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
    return <section aria-label="Owner Morning Brief" className="rounded-[1.6rem] bg-[#0b3d33] p-6 text-sm font-semibold text-white/80">Preparing your morning brief...</section>;
  }
  if (!program || parserFailed || cash.error || desk.error || absence.error) {
    return (
      <section aria-label="Owner Morning Brief" className="rounded-[1.6rem] border border-[#e3e8dd] bg-white p-6">
        <p className="text-[10px] font-extrabold uppercase tracking-[.22em] text-[#9a7b1e]">Owner Morning Brief</p>
        <h2 className="mt-2 text-xl font-black text-[#10231f]">Your brief could not load safely.</h2>
        <p className="mt-1 text-sm leading-6 text-[#5b6b61]">No numbers are shown rather than wrong numbers. Open Fees, Attendance or Communications below, or refresh.</p>
      </section>
    );
  }
  return (
    <section aria-label="Owner Morning Brief">
      <MorningBriefCards program={program} onNavigate={onNavigate} onParserError={() => setParserFailed(true)} />
      <p className="mt-3 text-[11px] font-semibold text-[#7a877d]">Live school numbers only. Cards open existing staff screens, nothing sends, publishes or posts money from the brief.</p>
    </section>
  );
}
