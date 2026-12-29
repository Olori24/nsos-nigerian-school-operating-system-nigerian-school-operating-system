import { FormEvent, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, School, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { NSOS_BRAND } from "@/lib/brand";

const ROLES = ["Proprietor", "Principal", "Bursar", "Admin", "Other"] as const;
const PUPIL_COUNTS = ["Under 100", "100 to 300", "301 to 700", "Over 700"] as const;
const PAINS = ["Fees owing", "Attendance", "Results", "Parent calls", "Admissions", "Owner visibility"] as const;
const BEST_TIMES = ["Morning", "Afternoon", "Evening", "Saturday"] as const;

const inputClass =
  "h-11 w-full rounded-xl border border-white/12 bg-white/[.08] px-3 text-sm text-white outline-none placeholder:text-white/30 focus:border-[#b8e3c1]";
const selectClass = `${inputClass} [&>option]:bg-[#123328] [&>option]:text-white`;
const labelClass = "grid gap-1.5 text-xs font-semibold text-white/75";

export default function LeadCapture() {
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [email, setEmail] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [role, setRole] = useState<(typeof ROLES)[number] | "">("");
  const [pupilCount, setPupilCount] = useState<(typeof PUPIL_COUNTS)[number] | "">("");
  const [biggestPain, setBiggestPain] = useState<(typeof PAINS)[number] | "">("");
  const [bestTime, setBestTime] = useState<(typeof BEST_TIMES)[number] | "">("");
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const capture = trpc.nsos.leads.capture.useMutation({
    onSuccess: () => {
      setSubmitted(true);
      toast.success("Walkthrough request received.");
    },
    onError: error => toast.error(error.message),
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!role || !pupilCount || !biggestPain) return;
    capture.mutate({
      firstName: fullName.trim().split(/\s+/)[0] ?? fullName,
      fullName,
      whatsapp,
      email,
      schoolName,
      role,
      pupilCount,
      biggestPain,
      bestTime: bestTime || undefined,
      consent: true,
      leadSource: "nsos.top/start",
    });
  };

  return (
    <main className="min-h-screen bg-[#0b1715] px-5 py-8 pb-44 text-white sm:px-8 lg:px-12 lg:pb-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-6xl flex-col overflow-hidden rounded-[1.8rem] border border-white/10 bg-[radial-gradient(circle_at_76%_18%,rgba(47,113,92,0.4),transparent_28%),linear-gradient(115deg,#10251f_0%,#0b1715_62%,#123328_100%)] shadow-2xl">
        <header className="flex items-center justify-between gap-2 px-4 py-5 min-[400px]:px-6 sm:px-9 sm:py-6">
          <a href="/" className="flex shrink-0 items-center gap-2 sm:gap-3" aria-label="NSOS home">
            <img loading="lazy" decoding="async" src="/icons/nsos-icon-192.png" alt="NSOS" className="h-9 w-9 shrink-0 rounded-xl" />
            <span className="shrink-0"><strong className="block whitespace-nowrap text-sm">NSOS</strong><span className="hidden whitespace-nowrap text-[9px] font-semibold uppercase tracking-[.15em] text-white/45 min-[520px]:block">Nigerian School OS</span></span>
          </a>
          <nav className="flex shrink-0 items-center gap-2 sm:gap-4" aria-label="NSOS links"><a href={NSOS_BRAND.socialLinks[0].url} target="_blank" rel="noreferrer" className="hidden whitespace-nowrap text-xs font-semibold text-white/65 hover:text-white min-[520px]:inline">{NSOS_BRAND.socialLinks[0].label}</a><a href="/app" className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full border border-white/25 px-3.5 text-xs font-bold text-white hover:bg-white/10">Sign in</a></nav>
        </header>

        <div className="grid flex-1 items-center gap-12 px-6 py-12 sm:px-9 lg:grid-cols-[1.05fr_.85fr] lg:px-16">
          <section>
            <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a6d7b5]">Book your School OS walkthrough</p>
            <h1 className="mt-5 max-w-3xl text-[clamp(2rem,10vw,3.2rem)] font-semibold leading-[1.04] tracking-[-.04em] [text-wrap:balance] sm:text-7xl sm:leading-[1.02]"><span className="block whitespace-nowrap">Your school should</span><span className="block whitespace-nowrap">not run on memory,</span><span className="block whitespace-nowrap">paper and panic.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/65">Tell us where your school is leaking time or fees. We will show you the exact NSOS screen that fixes it.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {["Fees owing, answered in one screen", "Attendance before first lesson ends", "Results without result week panic", "Parents informed, not calling your phone"].map(item => (
                <div key={item} className="flex items-center gap-2 text-xs text-white/65"><CheckCircle2 className="h-4 w-4 shrink-0 text-[#a6d7b5]" />{item}</div>
              ))}
            </div>
          </section>

          <section className="rounded-[1.4rem] border border-white/12 bg-white/[.07] p-6 shadow-2xl backdrop-blur-sm sm:p-7">
            {!submitted ? <>
            <div className="flex items-center gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#dcefe1] text-[#123b31]"><School className="h-5 w-5" /></span><div><p className="text-sm font-semibold">Book your School OS walkthrough</p><p className="mt-1 text-xs leading-5 text-white/45">Tell us where your school is leaking time or fees. We will show you the exact NSOS screen that fixes it.</p></div></div>
            <form onSubmit={submit} className="mt-6 grid gap-3 sm:grid-cols-2">
              <label className={labelClass}><span>Full name</span><input required maxLength={120} autoComplete="name" value={fullName} onChange={e => setFullName(e.target.value)} className={inputClass} placeholder="Your full name" /></label>
              <label className={labelClass}><span>WhatsApp number</span><input required type="tel" inputMode="tel" autoComplete="tel" maxLength={32} value={whatsapp} onChange={e => setWhatsapp(e.target.value)} className={inputClass} placeholder="0803 000 0000" /></label>
              <label className={labelClass}><span>Email</span><input required type="email" inputMode="email" maxLength={320} autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className={inputClass} placeholder="you@school.edu.ng" /></label>
              <label className={labelClass}><span>School name</span><input required maxLength={180} autoComplete="organization" value={schoolName} onChange={e => setSchoolName(e.target.value)} className={inputClass} placeholder="Your school name" /></label>
              <label className={labelClass}><span>Your role</span><select required value={role} onChange={e => setRole(e.target.value as typeof role)} className={selectClass}><option value="">Select your role</option>{ROLES.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
              <label className={labelClass}><span>Pupil count</span><select required value={pupilCount} onChange={e => setPupilCount(e.target.value as typeof pupilCount)} className={selectClass}><option value="">Select pupil count</option>{PUPIL_COUNTS.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
              <label className={labelClass}><span>Biggest pain today</span><select required value={biggestPain} onChange={e => setBiggestPain(e.target.value as typeof biggestPain)} className={selectClass}><option value="">Select biggest pain</option>{PAINS.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
              <label className={labelClass}><span>Best time to talk</span><select value={bestTime} onChange={e => setBestTime(e.target.value as typeof bestTime)} className={selectClass}><option value="">Any time</option>{BEST_TIMES.map(item => <option key={item} value={item}>{item}</option>)}</select></label>
              <label className="flex items-start gap-2 pt-1 text-[11px] leading-5 text-white/55 sm:col-span-2"><input required type="checkbox" checked={consent} onChange={e => setConsent(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#a6d7b5]" /><span>I agree to be contacted about my walkthrough on WhatsApp and email. I can opt out at any time. See <a href="/privacy" className="underline underline-offset-2 hover:text-white">Privacy</a> and <a href="/terms" className="underline underline-offset-2 hover:text-white">Terms</a>.</span></label>
              <button disabled={capture.isPending || !consent} className="mt-2 flex h-12 items-center justify-center gap-2 rounded-xl bg-[#d8b45a] px-4 text-sm font-black text-[#171106] transition hover:bg-[#f0cd78] disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2">{capture.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{capture.isPending ? "Booking..." : "Book my walkthrough"}<ArrowRight className="h-4 w-4" /></button>
            </form>
            <p className="mt-4 text-[10px] leading-4 text-white/30">No password is created by this form. We contact you only about your walkthrough unless you agree to updates.</p>
            </> : <div className="py-6">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#dcefe1] text-[#123b31]"><Sparkles className="h-6 w-6" /></div>
              <p className="mt-5 text-xl font-semibold">Walkthrough request received.</p>
              <p className="mt-2 text-sm leading-6 text-white/60">Thank you{fullName ? `, ${fullName.trim().split(/\s+/)[0]}` : ""}. We will contact you on WhatsApp{bestTime ? ` (${bestTime.toLowerCase()} preferred)` : ""} to fix your walkthrough time, prepared around {biggestPain ? biggestPain.toLowerCase() : "your biggest pain"} at {schoolName || "your school"}.</p>
              <p className="mt-3 text-[10px] leading-4 text-white/30">No password was created. We contact you only about your walkthrough unless you agree to updates.</p>
            </div>}
          </section>
        </div>
      </div>
    </main>
  );
}
