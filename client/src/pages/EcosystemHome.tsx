import React, { useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  BellRing,
  BookOpenCheck,
  CalendarCheck2,
  Download,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import { schoolHeroImage } from "./schoolHeroImage";

const pains = [
  {
    label: "Fee control",
    pain: "Fees are owing, but nobody can say exactly who, how much, or what was promised.",
    answer:
      "Every invoice, payment and balance sits in one fee record. The owner sees collected and outstanding money without begging the bursar for a fresh spreadsheet.",
  },
  {
    label: "Attendance clarity",
    pain: "Attendance registers arrive late. Absence is discovered after the parent calls you.",
    answer:
      "Teachers mark attendance in the system. Exceptions stand out early, so follow up starts while the school day can still be saved.",
  },
  {
    label: "Calmer results",
    pain: "Result week becomes nights of typing, checking totals and correcting report cards.",
    answer:
      "Scores, grades and academic records stay connected to the student. Result preparation becomes review and approval, not rescue work.",
  },
  {
    label: "Parent confidence",
    pain: "Parents call the proprietor for fees, results, closing time and every small notice.",
    answer:
      "Family communication and student records have one home. Staff answer from facts, and parents stop depending on your personal phone.",
  },
  {
    label: "Admissions that move",
    pain: "Admission enquiries live in notebooks, chats and memory. Good families quietly disappear.",
    answer:
      "Applications enter one admissions queue with a clear status. No serious enquiry should die because nobody remembered to call back.",
  },
  {
    label: "Owner visibility",
    pain: "You own the school, yet you learn about problems last.",
    answer:
      "One owner view brings admissions, attendance, fees and academic work together. You see where attention is needed before small issues become losses.",
  },
];

const ticker = [
  "Fees owing",
  "Registers late",
  "Result week chaos",
  "Parents calling your phone",
  "Enquiries forgotten",
  "Problems reaching you last",
];

const day = [
  ["7:00 am", "The gate opens", "New enquiries and returning families meet a front desk that can find records fast."],
  ["8:00 am", "Classes settle", "Attendance exceptions are visible early. Teachers teach. Admin follows up."],
  ["Midday", "Money gets clear", "Fee payments and outstanding balances are checked from one record, not three books."],
  ["Afternoon", "Parents get answers", "Notices, balances and student information come from the school system, not scattered chats."],
  ["Closing", "You see the day", "Admissions waiting, attendance concerns and fee position are ready for one calm review."],
];

const modules = [
  [GraduationCap, "Students and admissions", "Applications, student records, classes and guardians in one place."],
  [CalendarCheck2, "Attendance and timetable", "Daily presence and school structure without paper chasing."],
  [BookOpenCheck, "Academics and results", "Subjects, scores and report preparation connected to each learner."],
  [Banknote, "Fees and finance", "Invoices, payments, balances and outstanding fees the owner can trust."],
  [BellRing, "Family communication", "Clear notices and follow up that make the school look organised."],
  [ShieldCheck, "Roles and control", "Owner, admin, teacher, bursar and parent access separated by responsibility."],
] as const;

function useReveal() {
  const ref = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const items = root.querySelectorAll(".sl-reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("sl-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((item) => io.observe(item));
    return () => io.disconnect();
  }, []);
  return ref;
}

export default function EcosystemHome() {
  const ref = useReveal();
  return (
    <><a className="skip-link" href="#main-content">Skip to main content</a><main id="main-content" ref={ref} className="sl min-h-screen overflow-hidden bg-[#05100b] text-white">
      <style>{`
        .sl .display-face{font-family:"Newsreader",Georgia,serif}
        .sl-hero-img{animation:sl-zoom 22s ease-out both}
        @keyframes sl-zoom{from{transform:scale(1.14)}to{transform:scale(1.02)}}
        .sl-grain{background-image:radial-gradient(rgba(255,255,255,.14) 1px,transparent 1px);background-size:4px 4px;opacity:.10}
        .sl-ticker{display:flex;gap:0;width:max-content;animation:sl-tick 30s linear infinite}
        @keyframes sl-tick{to{transform:translateX(-50%)}}
        .sl-reveal{opacity:0;transform:translateY(28px);transition:opacity .9s cubic-bezier(.22,1,.36,1),transform .9s cubic-bezier(.22,1,.36,1)}
        .sl-reveal.sl-in{opacity:1;transform:none}
        .sl-line{transform-origin:left;animation:sl-grow 1.6s cubic-bezier(.22,1,.36,1) .3s both}
        @keyframes sl-grow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
        @media (prefers-reduced-motion: reduce){
          .sl-hero-img,.sl-ticker,.sl-line{animation:none}
          .sl-reveal{opacity:1;transform:none;transition:none}
        }
      `}</style>

      {/* Cinematic hero */}
      <section className="relative flex min-h-[100svh] flex-col">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={schoolHeroImage}
            alt="A Nigerian school proprietress standing calmly in her school office while staff welcome students and parents"
            className="sl-hero-img h-full w-full object-cover object-[68%_center]"
            loading="eager" fetchPriority="high" decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#05100b] via-[#05100b]/82 to-[#05100b]/18" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#05100b] via-transparent to-[#05100b]/55" />
          <div className="sl-grain pointer-events-none absolute inset-0" />
        </div>

        <header className="relative z-10">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-1.5 px-3 py-4 min-[400px]:gap-2 min-[400px]:px-5 sm:gap-4 sm:px-8 sm:py-5 lg:px-10">
            <a href="/" aria-label="NSOS School OS home" className="flex shrink-0 items-center gap-2 sm:gap-3">
              <img loading="lazy" decoding="async" src="/icons/nsos-icon-192.png" alt="" className="h-9 w-9 shrink-0 rounded-xl ring-1 ring-white/25 sm:h-10 sm:w-10" />
              <span className="shrink-0">
                <span data-testid="brand-name" className="block whitespace-nowrap text-sm font-black tracking-[0.14em] sm:text-base sm:tracking-[0.18em]">NSOS</span>
                <span className="hidden whitespace-nowrap text-[8px] font-bold uppercase tracking-[0.2em] text-[#b7e2c8] min-[760px]:block sm:text-[9px] sm:tracking-[0.28em]">School Operating System</span>
              </span>
            </a>
            <nav className="hidden items-center gap-9 text-sm font-medium text-white/75 lg:flex" aria-label="Main navigation">
              <a className="transition hover:text-white" href="#pain">The pain</a>
              <a className="transition hover:text-white" href="#solution">The solution</a>
              <a className="transition hover:text-white" href="#day">Your school day</a>
            </nav>
            <div className="flex shrink-0 items-center gap-1.5 min-[400px]:gap-2 sm:gap-3">
              <button type="button" aria-label="Download NSOS app" title="Download NSOS app" onClick={() => window.dispatchEvent(new CustomEvent("nsos:install-request"))} className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-white/20 px-2.5 text-xs font-bold text-white/85 backdrop-blur transition hover:bg-white/10 min-[760px]:px-3.5 sm:text-sm">
                <Download size={15} aria-hidden="true" /><span className="hidden min-[760px]:inline">Download app</span>
              </button>
              <a href="/app" className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border border-white/30 px-2.5 text-xs font-semibold backdrop-blur transition hover:bg-white/10 min-[400px]:px-3.5 min-[400px]:text-sm">Sign in</a>
              <a href="/start" aria-label="Book a walkthrough" className="inline-flex min-h-11 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#d8b45a] px-2.5 text-xs font-black text-[#171106] shadow-[0_14px_40px_rgba(216,180,90,0.35)] transition hover:bg-[#f0cd78] min-[400px]:gap-1.5 min-[400px]:px-3.5 min-[400px]:text-sm sm:px-5">
                <span className="hidden min-[760px]:inline">Book a walkthrough</span><span className="min-[760px]:hidden">Book tour</span> <ArrowRight size={15} aria-hidden="true" className="hidden min-[360px]:block" />
              </a>
            </div>
          </div>
        </header>

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pb-10 pt-16 sm:px-8 lg:px-10 lg:pb-14">
          <p className="flex items-center gap-3 text-[11px] font-black uppercase tracking-[0.3em] text-[#f0cd78]">
            <span className="sl-line inline-block h-px w-12 bg-[#d8b45a]" />
            Built for Nigerian schools
          </p>
          <h1 className="display-face mt-6 max-w-4xl text-[clamp(1.72rem,8.3vw,5.75rem)] font-medium leading-[1.06] tracking-[-0.02em]">
            <span className="block whitespace-nowrap">Your school should</span>
            <span className="block whitespace-nowrap">not run on memory,</span>
            <span className="block whitespace-nowrap">paper and <em className="text-[#e9c96f]">panic.</em></span>
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-white/82 sm:text-lg">
            Fees owing. Registers late. Result week in chaos. Parents calling your personal phone.
            NSOS brings admissions, students, attendance, results, fees and family communication into
            one calm system, so the school runs even when you are not standing over everybody.
          </p>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href="/start" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#d8b45a] px-8 text-base font-black text-[#171106] shadow-[0_20px_50px_rgba(216,180,90,0.35)] transition hover:-translate-y-0.5 hover:bg-[#f0cd78]">
              Start my school setup <ArrowRight size={19} />
            </a>
            <a href="#pain" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full border border-white/35 px-8 text-base font-bold backdrop-blur transition hover:bg-white/10">
              See the pain solved <ArrowUpRight size={18} />
            </a>
          </div>

          <div className="mt-12 rounded-[1.6rem] border border-white/18 bg-[#05100b]/62 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-[10px] font-black uppercase tracking-[0.26em] text-[#f0cd78]">Monday, 7:04 am. The morning you want</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/45">Illustrative owner view</p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                ["Fees", "Collected and outstanding, by family"],
                ["Attendance", "Exceptions visible before assembly ends"],
                ["Admissions", "Every enquiry queued, none forgotten"],
              ].map(([title, text]) => (
                <div key={title} className="rounded-2xl bg-white/[0.07] px-4 py-4 ring-1 ring-white/10">
                  <p className="display-face text-2xl text-[#b7e2c8]">{title}</p>
                  <p className="mt-1 text-sm leading-6 text-white/72">{text}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm font-medium text-white/78">Parents welcomed. Staff clear. Fees visible. You lead the school, instead of chasing it.</p>
          </div>
        </div>
      </section>

      {/* Pain ticker */}
      <section aria-hidden="true" className="overflow-hidden border-y border-[#d8b45a]/30 bg-[#d8b45a] py-4 text-[#171106]">
        <div className="sl-ticker">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center">
              {ticker.map((item) => (
                <span key={`${copy}-${item}`} className="flex items-center whitespace-nowrap text-sm font-black uppercase tracking-[0.18em]">
                  <span className="px-6">{item}</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#171106]/60" />
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      {/* Pain chapters */}
      <section id="pain" className="scroll-mt-10 px-5 py-24 sm:px-8 lg:px-10 lg:py-36">
        <div className="mx-auto max-w-7xl">
          <p className="sl-reveal text-[11px] font-black uppercase tracking-[0.3em] text-[#f0cd78]">You already know this pain</p>
          <h2 className="sl-reveal display-face mt-5 max-w-4xl text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            The school is busy. Too much of the work is still <em className="text-[#e9c96f]">invisible.</em>
          </h2>
          <p className="sl-reveal mt-7 max-w-2xl text-base leading-8 text-white/68">
            A good school can still lose money and trust when records are scattered. NSOS does not ask
            you to work harder. It gives every important job one place, one owner and one clear status.
          </p>

          <div className="mt-16 border-t border-white/12">
            {pains.map(({ label, pain, answer }, index) => (
              <article
                key={label}
                className="sl-reveal group grid gap-5 border-b border-white/12 py-10 transition-colors hover:bg-white/[0.025] sm:py-12 lg:grid-cols-[110px_1.15fr_0.85fr] lg:gap-10 lg:px-4"
              >
                <p className="display-face text-5xl text-white/22 transition group-hover:text-[#d8b45a]">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.26em] text-[#9bd6b2]">{label}</p>
                  <h3 className="display-face mt-3 text-3xl font-medium leading-snug tracking-tight sm:text-4xl">{pain}</h3>
                </div>
                <div className="lg:pt-9">
                  <p className="text-[10px] font-black uppercase tracking-[0.26em] text-[#f0cd78]">With NSOS</p>
                  <p className="mt-3 text-[15px] leading-8 text-white/68">{answer}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Solution */}
      <section id="solution" className="scroll-mt-10 border-y border-white/10 bg-[#0a1f16] px-5 py-24 sm:px-8 lg:px-10 lg:py-36">
        <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-2">
          <div className="sl-reveal">
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-[#9bd6b2]">One system. One truth.</p>
            <h2 className="display-face mt-5 text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl">
              Open one screen. <em className="text-[#e9c96f]">Know your school.</em>
            </h2>
            <p className="mt-7 max-w-xl text-base leading-8 text-white/68">
              Stop asking five people for five versions of the same answer. NSOS connects the daily work
              of the school, so decisions start from the record, not from whoever shouted last.
            </p>
            <blockquote className="mt-10 border-l-2 border-[#d8b45a] pl-6">
              <p className="display-face text-2xl leading-snug text-white/92 sm:text-3xl">
                If your school stops when your phone sleeps, you do not have a system yet. You have dependence.
              </p>
              <cite className="mt-4 block text-sm not-italic leading-7 text-white/58">
                NSOS helps you build the system your staff can follow and you can supervise.
              </cite>
            </blockquote>
            <a href="/start" className="mt-10 inline-flex min-h-14 items-center gap-3 rounded-full bg-[#d8b45a] px-8 text-base font-black text-[#171106] transition hover:-translate-y-0.5 hover:bg-[#f0cd78]">
              Book my walkthrough <ArrowRight size={19} />
            </a>
          </div>

          <div className="sl-reveal relative">
            <div className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-[#d8b45a]/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/15 bg-[#05100b] shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <p className="text-[10px] font-black uppercase tracking-[0.24em] text-white/55">Owner morning brief</p>
                <span className="rounded-full bg-[#9bd6b2]/12 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-[#9bd6b2]">Illustrative</span>
              </div>
              <div className="space-y-3 p-6">
                {[
                  ["Fees", "Who has paid, who is owing, what was promised"],
                  ["Attendance", "Classes marked, exceptions waiting for follow up"],
                  ["Admissions", "New enquiries with a named owner and next step"],
                  ["Results", "Scores connected to each learner, ready to review"],
                ].map(([title, text]) => (
                  <div key={title} className="flex items-start gap-4 rounded-2xl bg-white/[0.045] px-5 py-4 ring-1 ring-white/8">
                    <BadgeCheck className="mt-0.5 shrink-0 text-[#9bd6b2]" size={20} />
                    <div>
                      <p className="font-bold">{title}</p>
                      <p className="mt-0.5 text-sm leading-6 text-white/60">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 divide-x divide-white/10 border-t border-white/10 text-center">
                {modules.slice(0, 2).map(([Icon, title]) => (
                  <p key={title} className="flex items-center justify-center gap-2 px-3 py-4 text-xs font-bold text-white/70">
                    <Icon size={16} className="text-[#f0cd78]" /> {title}
                  </p>
                ))}
              </div>
            </div>
            <ul className="relative mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
              {modules.slice(2).map(([Icon, title, text]) => (
                <li key={title} className="flex gap-3 text-sm leading-6 text-white/62">
                  <Icon size={18} className="mt-1 shrink-0 text-[#9bd6b2]" />
                  <span><strong className="text-white">{title}.</strong> {text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* School day */}
      <section id="day" className="scroll-mt-10 px-5 py-24 sm:px-8 lg:px-10 lg:py-36">
        <div className="mx-auto max-w-7xl">
          <p className="sl-reveal text-[11px] font-black uppercase tracking-[0.3em] text-[#f0cd78]">Picture next term</p>
          <h2 className="sl-reveal display-face mt-5 max-w-3xl text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl">
            A school day that feels <em className="text-[#e9c96f]">under control.</em>
          </h2>

          <ol className="relative mt-16 space-y-0 border-l border-white/14 pl-8 sm:pl-12 lg:grid lg:grid-cols-5 lg:gap-8 lg:border-l-0 lg:pl-0">
            {day.map(([time, title, text]) => (
              <li key={time} className="sl-reveal relative pb-12 last:pb-0 lg:border-t lg:border-white/14 lg:pb-0 lg:pt-8">
                <span className="absolute -left-[37px] top-1.5 h-2.5 w-2.5 rounded-full bg-[#d8b45a] ring-4 ring-[#d8b45a]/20 sm:-left-[53px] lg:-top-[5px] lg:left-0" />
                <p className="text-[11px] font-black uppercase tracking-[0.24em] text-[#f0cd78]">{time}</p>
                <h3 className="display-face mt-3 text-2xl font-medium leading-snug">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-white/62">{text}</p>
              </li>
            ))}
          </ol>

          <div className="sl-reveal mt-20 grid overflow-hidden rounded-[2rem] border border-white/12 lg:grid-cols-2">
            <div className="bg-[#170f06] p-8 sm:p-12">
              <p className="text-[11px] font-black uppercase tracking-[0.26em] text-[#f0cd78]">The old way</p>
              <ul className="mt-7 space-y-5">
                {["Fee balances argued from memory", "Registers and results rebuilt under pressure", "Admission enquiries forgotten in chats", "Parents depend on the proprietor phone", "Problems reach the owner after damage is done"].map((item) => (
                  <li key={item} className="display-face flex gap-4 text-xl leading-snug text-[#d8cbb2]">
                    <span aria-hidden="true" className="text-[#d8b45a]">×</span>{item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-[#123328] p-8 sm:p-12">
              <p className="text-[11px] font-black uppercase tracking-[0.26em] text-[#9bd6b2]">The NSOS way</p>
              <ul className="mt-7 space-y-5">
                {["One fee record for every family", "Attendance and results connected to students", "One admissions queue with clear follow up", "Staff answer parents from shared facts", "Owner sees exceptions early and acts calmly"].map((item) => (
                  <li key={item} className="display-face flex gap-4 text-xl leading-snug text-[#e4f0e7]">
                    <BadgeCheck className="mt-1 shrink-0 text-[#9bd6b2]" size={20} />{item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Straight answers */}
      <section className="bg-[#f4efe3] px-5 py-24 text-[#142c22] sm:px-8 lg:px-10 lg:py-32">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="sl-reveal">
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-[#145b46]">Before you decide</p>
            <h2 className="display-face mt-5 text-5xl font-medium leading-[1.02] tracking-tight sm:text-6xl">
              Serious questions. <em>Straight answers.</em>
            </h2>
            <p className="mt-7 max-w-md text-base leading-8 text-[#52675b]">
              You should not buy software because a page sounded sweet. Bring your hardest school problem
              to the walkthrough and judge NSOS against your real term.
            </p>
          </div>
          <div className="sl-reveal divide-y divide-[#142c22]/12 border-y border-[#142c22]/12">
            {[
              ["My staff are not very technical.", "Start with the few daily jobs that matter most: students, attendance, fees and follow up. Roles keep each person focused on their own work."],
              ["We already have records in books and spreadsheets.", "Bring what you have to the setup conversation. The goal is a clean starting record, not pretending your history does not exist."],
              ["Will I lose control to software or AI?", "No. NSOS is built around staff responsibility and human approval. The system organises the work. Your people still decide."],
              ["What should I prepare for the walkthrough?", "Bring one real pain: fee collection, attendance, results, admissions or parent communication. We will walk through that problem first."],
            ].map(([question, answer]) => (
              <article key={question} className="py-7">
                <h3 className="display-face text-2xl font-medium leading-snug">{question}</h3>
                <p className="mt-2 max-w-2xl leading-8 text-[#52675b]">{answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final call */}
      <section id="start" className="relative scroll-mt-10 overflow-hidden px-5 py-28 sm:px-8 lg:px-10 lg:py-40">
        <img src={schoolHeroImage} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover object-[70%_center] opacity-35" decoding="async" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#05100b] via-[#05100b]/78 to-[#05100b]" />
        <div className="sl-grain pointer-events-none absolute inset-0" />
        <div className="sl-reveal relative mx-auto max-w-4xl text-center">
          <p className="text-[11px] font-black uppercase tracking-[0.3em] text-[#f0cd78]">Founding school setup</p>
          <h2 className="display-face mt-6 text-5xl font-medium leading-[1.02] tracking-tight sm:text-7xl">
            Bring us the school problem that is costing you <em className="text-[#e9c96f]">sleep.</em>
          </h2>
          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-white/75">
            Book the walkthrough, show us how your school runs today, and see how NSOS would carry that
            work. No pressure to pretend. Judge it by your fees, your registers, your results and your parents.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="/start" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#d8b45a] px-9 text-base font-black text-[#171106] shadow-[0_20px_50px_rgba(216,180,90,0.35)] transition hover:-translate-y-0.5 hover:bg-[#f0cd78]">
              Book my walkthrough <ArrowRight size={19} />
            </a>
            <a href="mailto:hello@nsos.top?subject=NSOS%20School%20OS%20walkthrough" className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/35 px-9 text-base font-bold backdrop-blur transition hover:bg-white/10">
              Email hello@nsos.top
            </a>
          </div>
          <p className="mt-7 text-sm text-white/60">
            Already using NSOS?{" "}
            <a href="/app" className="font-bold text-[#b7e2c8] underline underline-offset-4">Sign in to your school</a>
          </p>
        </div>
      </section>

      <footer className="border-t border-white/10 px-5 pb-44 pt-10 text-sm text-white/48 sm:px-8 lg:px-10 lg:pb-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} NSOS School Operating System. Built for schools that want calm control.</p>
          <nav className="flex flex-wrap gap-5" aria-label="Footer navigation">
            <a href="/start" className="transition hover:text-white">Book a walkthrough</a>
            <a href="/app" className="transition hover:text-white">Sign in</a>
            <a href="/privacy" className="transition hover:text-white">Privacy</a>
            <a href="/terms" className="transition hover:text-white">Terms</a>
            <a href="mailto:hello@nsos.top" className="transition hover:text-white">hello@nsos.top</a>
          </nav>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#05100b]/92 p-3 backdrop-blur-xl md:hidden">
        <a href="/start" className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#d8b45a] px-6 font-black text-[#171106] shadow-[0_16px_40px_rgba(216,180,90,0.35)]">
          Book my school walkthrough <ArrowRight size={18} />
        </a>
      </div>
    </main></>
  );
}
