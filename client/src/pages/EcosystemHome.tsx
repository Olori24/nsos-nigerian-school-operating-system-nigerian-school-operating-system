import React from "react";
import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BellRing,
  BookOpenCheck,
  CalendarCheck2,
  ClipboardCheck,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  HeartHandshake,
  MessageCircleWarning,
  PhoneCall,
  ShieldCheck,
  Sparkles,
  UserRoundSearch,
  WalletCards,
} from "lucide-react";
import { schoolHeroImage } from "./schoolHeroImage";

const pains = [
  {
    icon: WalletCards,
    pain: "Fees are owing, but nobody can say exactly who, how much, or what was promised.",
    answer: "Every invoice, payment and balance sits in one fee record. The owner sees collected and outstanding money without begging the bursar for a fresh spreadsheet.",
    label: "Fee control",
  },
  {
    icon: ClipboardCheck,
    pain: "Attendance registers arrive late. Absence is discovered after the parent calls you.",
    answer: "Teachers mark attendance in the system. Exceptions stand out early, so follow up starts while the school day can still be saved.",
    label: "Attendance clarity",
  },
  {
    icon: FileSpreadsheet,
    pain: "Result week becomes nights of typing, checking totals and correcting report cards.",
    answer: "Scores, grades and academic records stay connected to the student. Result preparation becomes review and approval, not rescue work.",
    label: "Calmer results",
  },
  {
    icon: PhoneCall,
    pain: "Parents call the proprietor for fees, results, closing time and every small notice.",
    answer: "Family communication and student records have one home. Staff answer from facts, and parents stop depending on your personal phone.",
    label: "Parent confidence",
  },
  {
    icon: UserRoundSearch,
    pain: "Admission enquiries live in notebooks, chats and memory. Good families quietly disappear.",
    answer: "Applications enter one admissions queue with a clear status. No serious enquiry should die because nobody remembered to call back.",
    label: "Admissions that move",
  },
  {
    icon: Eye,
    pain: "You own the school, yet you learn about problems last.",
    answer: "One owner view brings admissions, attendance, fees and academic work together. You see where attention is needed before small issues become losses.",
    label: "Owner visibility",
  },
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
];

export default function EcosystemHome() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#07130f] pb-20 text-white md:pb-0">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07130f]/90 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-4 sm:px-8 lg:px-10">
          <a href="/" aria-label="NSOS School OS home" className="flex items-center gap-3">
            <img src="/icons/nsos-icon-192.png" alt="" className="h-10 w-10 rounded-xl" />
            <span>
              <span className="block text-base font-black tracking-[0.14em]">NSOS</span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.24em] text-[#9bc9ae]">School Operating System</span>
            </span>
          </a>
          <nav className="hidden items-center gap-8 text-sm font-medium text-[#c4d6ca] lg:flex" aria-label="Main navigation">
            <a className="transition hover:text-white" href="#pain">The pain</a>
            <a className="transition hover:text-white" href="#solution">The solution</a>
            <a className="transition hover:text-white" href="#day">Your school day</a>
            <a className="transition hover:text-white" href="#start">Start</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <a href="/app" className="hidden rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold transition hover:border-[#b7e2c8] hover:bg-white/5 sm:inline-flex">Sign in</a>
            <a href="/start" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#d8b45a] px-4 py-2.5 text-sm font-black text-[#171106] transition hover:bg-[#f0cd78] sm:px-5">
              Book a walkthrough <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </header>

      <section className="relative">
        <div className="pointer-events-none absolute -left-40 top-20 h-[520px] w-[520px] rounded-full bg-[#1d6a4c]/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-32 top-0 h-[460px] w-[460px] rounded-full bg-[#d8b45a]/10 blur-3xl" />
        <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-14 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:px-10 lg:pb-24 lg:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-[#d8b45a]/35 bg-[#d8b45a]/10 px-4 py-2 text-[11px] font-black uppercase tracking-[0.18em] text-[#f0cd78]">
              <Sparkles size={14} /> Built for Nigerian schools
            </p>
            <h1 className="mt-7 max-w-3xl text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-6xl lg:text-[76px]">
              Your school should not run on memory, paper and <span className="text-[#d8b45a]">panic.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-lg leading-8 text-[#c2d4c8]">
              Fees owing. Registers late. Result week in chaos. Parents calling your personal phone. NSOS brings admissions, students, attendance, results, fees and family communication into one calm system, so the school can run even when you are not standing over everybody.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="/start" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#d8b45a] px-7 py-4 text-base font-black text-[#171106] shadow-[0_18px_45px_rgba(216,180,90,0.25)] transition hover:-translate-y-0.5 hover:bg-[#f0cd78]">
                Start my school setup <ArrowRight size={19} />
              </a>
              <a href="#pain" className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/25 px-7 py-4 text-base font-bold transition hover:border-[#b7e2c8] hover:bg-white/5">
                See the pain solved
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-[#a9beb1]">
              {["Nigeria first workflows", "Role based access", "Human approval stays in control"].map((item) => (
                <span key={item} className="inline-flex items-center gap-2"><BadgeCheck size={16} className="text-[#9bd6b2]" />{item}</span>
              ))}
            </div>
          </div>

          <figure className="relative">
            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-[#d8b45a]/25 via-transparent to-[#1d6a4c]/30 blur-2xl" />
            <img
              src={schoolHeroImage}
              alt="A Nigerian school proprietress standing calmly in her school office while staff welcome students and parents"
              className="relative aspect-[4/3] w-full rounded-[2rem] border border-white/15 object-cover shadow-2xl lg:aspect-[5/4]"
              loading="eager"
            />
            <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/20 bg-[#07130f]/88 p-4 shadow-xl backdrop-blur-xl sm:inset-x-6 sm:bottom-6 sm:p-5">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#f0cd78]">The morning you want</p>
              <p className="mt-2 text-base font-semibold leading-6">Parents welcomed. Staff clear. Fees visible. You lead the school, instead of chasing it.</p>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-[11px] font-bold text-[#cfe4d6]">
                <span className="rounded-xl bg-white/10 px-2 py-2.5">Fees clear</span>
                <span className="rounded-xl bg-white/10 px-2 py-2.5">Attendance seen</span>
                <span className="rounded-xl bg-white/10 px-2 py-2.5">Admissions moving</span>
              </div>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-y border-[#d8b45a]/25 bg-[#d8b45a] px-5 py-7 text-[#171106] sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
          <p className="max-w-3xl text-2xl font-black leading-tight tracking-tight sm:text-3xl">Every term you delay, the same paper, the same chasing and the same leakage return.</p>
          <a href="/start" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-[#07130f] px-6 py-3 font-black text-white transition hover:bg-[#123328]">Fix it this term <ArrowRight size={17} /></a>
        </div>
      </section>

      <section id="pain" className="scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#f0cd78]">You already know this pain</p>
              <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">The school is busy. Too much of the work is still invisible.</h2>
            </div>
            <p className="max-w-2xl text-base leading-8 text-[#b6c8bd] lg:justify-self-end">
              A good school can still lose money and trust when records are scattered. NSOS does not ask you to work harder. It gives every important job one place, one owner and one clear status.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {pains.map(({ icon: Icon, pain, answer, label }) => (
              <article key={label} className="group flex h-full flex-col rounded-[1.6rem] border border-white/10 bg-white/[0.045] p-6 transition duration-300 hover:-translate-y-1 hover:border-[#d8b45a]/45 hover:bg-white/[0.07] sm:p-7">
                <div className="flex items-center justify-between gap-4">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#d8b45a]/12 text-[#f0cd78]"><Icon size={23} /></span>
                  <span className="rounded-full bg-[#9bd6b2]/10 px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-[#9bd6b2]">{label}</span>
                </div>
                <h3 className="mt-6 text-xl font-semibold leading-8 tracking-tight">{pain}</h3>
                <div className="mt-5 border-t border-white/10 pt-5">
                  <p className="text-xs font-black uppercase tracking-[0.18em] text-[#9bd6b2]">With NSOS</p>
                  <p className="mt-3 text-sm leading-7 text-[#b9cabe]">{answer}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="solution" className="scroll-mt-24 border-y border-white/10 bg-[#0d2018] px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#9bd6b2]">One system. One truth.</p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">Open one screen. Know your school.</h2>
            <p className="mt-6 text-base leading-8 text-[#b6c8bd]">
              Stop asking five people for five versions of the same answer. NSOS connects the daily work of the school, so decisions start from the record, not from whoever shouted last.
            </p>
            <div className="mt-8 rounded-[1.6rem] border border-[#d8b45a]/30 bg-[#d8b45a]/10 p-6">
              <MessageCircleWarning className="text-[#f0cd78]" size={28} />
              <p className="mt-4 text-xl font-semibold leading-8">If your school stops when your phone sleeps, you do not have a system yet. You have dependence.</p>
              <p className="mt-3 text-sm leading-7 text-[#c9d8ce]">NSOS helps you build the system your staff can follow and you can supervise.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {modules.map(([Icon, title, text]) => (
              <article key={title as string} className="rounded-[1.4rem] border border-white/10 bg-[#07130f]/70 p-6">
                <Icon className="text-[#9bd6b2]" size={26} />
                <h3 className="mt-5 text-lg font-bold">{title as string}</h3>
                <p className="mt-2 text-sm leading-7 text-[#aebfb4]">{text as string}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="day" className="scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="max-w-3xl">
            <p className="text-xs font-black uppercase tracking-[0.22em] text-[#f0cd78]">Picture next term</p>
            <h2 className="mt-4 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">A school day that feels under control.</h2>
          </div>
          <ol className="mt-12 grid gap-4 md:grid-cols-5">
            {day.map(([time, title, text], index) => (
              <li key={time} className="relative rounded-[1.4rem] border border-white/10 bg-white/[0.04] p-6">
                <span className="text-xs font-black uppercase tracking-[0.16em] text-[#f0cd78]">{time}</span>
                <span className="absolute right-5 top-5 grid h-8 w-8 place-items-center rounded-full bg-[#9bd6b2]/12 text-sm font-black text-[#9bd6b2]">{index + 1}</span>
                <h3 className="mt-8 text-lg font-bold leading-6">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-[#aebfb4]">{text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-12 grid overflow-hidden rounded-[2rem] border border-white/10 lg:grid-cols-2">
            <div className="bg-[#1a1208] p-7 sm:p-10">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#f0cd78]">The old way</p>
              <ul className="mt-6 space-y-4 text-base leading-7 text-[#d8cbb2]">
                {["Fee balances argued from memory", "Registers and results rebuilt under pressure", "Admission enquiries forgotten in chats", "Parents depend on the proprietor phone", "Problems reach the owner after damage is done"].map((item) => <li key={item} className="flex gap-3"><span aria-hidden="true">×</span>{item}</li>)}
              </ul>
            </div>
            <div className="bg-[#123328] p-7 sm:p-10">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#9bd6b2]">The NSOS way</p>
              <ul className="mt-6 space-y-4 text-base leading-7 text-[#d9eadf]">
                {["One fee record for every family", "Attendance and results connected to students", "One admissions queue with clear follow up", "Staff answer parents from shared facts", "Owner sees exceptions early and acts calmly"].map((item) => <li key={item} className="flex gap-3"><BadgeCheck className="mt-1 shrink-0 text-[#9bd6b2]" size={19} />{item}</li>)}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[#f4efe3] px-5 py-20 text-[#142c22] sm:px-8 lg:px-10 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <HeartHandshake className="text-[#145b46]" size={34} />
            <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">Serious questions. Straight answers.</h2>
            <p className="mt-5 text-base leading-8 text-[#52675b]">You should not buy software because a page sounded sweet. Bring your hardest school problem to the walkthrough and judge NSOS against your real term.</p>
          </div>
          <div className="divide-y divide-[#142c22]/12 border-y border-[#142c22]/12">
            {[
              ["My staff are not very technical.", "Start with the few daily jobs that matter most: students, attendance, fees and follow up. Roles keep each person focused on their own work."],
              ["We already have records in books and spreadsheets.", "Bring what you have to the setup conversation. The goal is a clean starting record, not pretending your history does not exist."],
              ["Will I lose control to software or AI?", "No. NSOS is built around staff responsibility and human approval. The system organises the work. Your people still decide."],
              ["What should I prepare for the walkthrough?", "Bring one real pain: fee collection, attendance, results, admissions or parent communication. We will walk through that problem first."],
            ].map(([question, answer]) => (
              <article key={question} className="py-6">
                <h3 className="text-lg font-black">{question}</h3>
                <p className="mt-2 leading-7 text-[#52675b]">{answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="start" className="scroll-mt-24 px-5 py-20 sm:px-8 lg:px-10 lg:py-28">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2.2rem] border border-[#d8b45a]/35 bg-gradient-to-br from-[#173c2c] via-[#0d2018] to-[#07130f] px-6 py-14 text-center shadow-2xl sm:px-10 lg:py-20">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#d8b45a]/15 blur-3xl" />
          <p className="relative text-xs font-black uppercase tracking-[0.22em] text-[#f0cd78]">Founding school setup</p>
          <h2 className="relative mx-auto mt-5 max-w-4xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">Bring us the school problem that is costing you sleep.</h2>
          <p className="relative mx-auto mt-6 max-w-2xl text-base leading-8 text-[#c2d4c8]">
            Book the walkthrough, show us how your school runs today, and see how NSOS would carry that work. No pressure to pretend. Judge it by your fees, your registers, your results and your parents.
          </p>
          <div className="relative mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="/start" className="inline-flex min-h-14 items-center justify-center gap-3 rounded-full bg-[#d8b45a] px-8 py-4 text-base font-black text-[#171106] transition hover:-translate-y-0.5 hover:bg-[#f0cd78]">Book my walkthrough <ArrowRight size={19} /></a>
            <a href="mailto:hello@nsos.top?subject=NSOS%20School%20OS%20walkthrough" className="inline-flex min-h-14 items-center justify-center rounded-full border border-white/25 px-8 py-4 text-base font-bold transition hover:border-[#b7e2c8] hover:bg-white/5">Email hello@nsos.top</a>
          </div>
          <p className="relative mt-6 text-sm text-[#93aa9b]">Already using NSOS? <a href="/app" className="font-bold text-[#b7e2c8] underline underline-offset-4">Sign in to your school</a></p>
        </div>
      </section>

      <footer className="border-t border-white/10 px-5 pb-44 pt-10 text-sm text-[#81988a] sm:px-8 lg:px-10 lg:pb-10">
        <div className="mx-auto flex max-w-7xl flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} NSOS School Operating System. Built for schools that want calm control.</p>
          <nav className="flex flex-wrap gap-5" aria-label="Footer navigation">
            <a href="/start" className="hover:text-white">Book a walkthrough</a>
            <a href="/app" className="hover:text-white">Sign in</a>
            <a href="/privacy" className="hover:text-white">Privacy</a>
            <a href="/terms" className="hover:text-white">Terms</a>
            <a href="mailto:hello@nsos.top" className="hover:text-white">hello@nsos.top</a>
          </nav>
        </div>
      </footer>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#07130f]/94 p-3 backdrop-blur-xl md:hidden">
        <a href="/start" className="flex min-h-14 items-center justify-center gap-2 rounded-full bg-[#d8b45a] px-6 py-3 font-black text-[#171106]">Book my school walkthrough <ArrowRight size={18} /></a>
      </div>
    </main>
  );
}
