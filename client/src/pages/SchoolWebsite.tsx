import { trpc } from "@/lib/trpc";
import { ArrowUpRight, BookOpen, Eye, GraduationCap, Loader2, MapPin, Phone, School, Sparkles, Users } from "@/components/icons";
import { useEffect, useMemo, useState } from "react";
import { useRoute } from "wouter";
import { isEnzonicStagingHost } from "@/lib/hostRouting";

type SiteQuery = { data?: PublicSchoolSite; isLoading: boolean };
type PublicSchoolSite = {
  school: { name: string; shortCode?: string; state?: string | null };
  website: { headline?: string | null; introduction?: string | null; primaryColor?: string | null; campusLocation?: string | null; contactPhone?: string | null; contactEmail?: string | null; logoUrl?: string | null; heroUrl?: string | null; visualTheme?: "modern" | "academic" | "community" | null; websiteContent?: { about?: string; principalName?: string; principalTitle?: string; principalMessage?: string; programmes?: string[]; faqs?: Array<{ question: string; answer: string }>; socialLinks?: Array<{ label: string; url: string }> } | null };
  admissionsUrl?: string | null;
};
type WebsitePreviewInput = { headline?: string; introduction?: string; primaryColor?: string; campusLocation?: string; contactPhone?: string; contactEmail?: string; logoUrl?: string | null; heroUrl?: string | null; visualTheme?: "modern" | "academic" | "community" | null; websiteContent?: PublicSchoolSite["website"]["websiteContent"] };
export type WebsitePreviewSection = "brand" | "hero" | "about" | "principal" | "programmes" | "faqs" | "contact" | "location" | "admissions";

const ACCENTS = ["#f59e0b", "#0ea5e9", "#ec4899", "#8b5cf6", "#10b981", "#f97316"];
export function schoolMonogram(name: string) {
  const words = name.replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(w => w && !/^(of|the|and|&)$/i.test(w));
  return (words.slice(0, 2).map(w => w[0]).join("") || "S").toUpperCase();
}
export function safeBrandColor(value?: string | null) {
  return value && /^#[0-9a-f]{6}$/i.test(value.trim()) ? value.trim() : "#0f766e";
}
function SchoolEmblem({ school, logoUrl, brand, size = "md" }: { school: { name: string }; logoUrl?: string | null; brand: string; size?: "md" | "lg" }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [logoUrl]);
  const box = size === "lg" ? "h-24 w-24 rounded-[1.75rem] text-3xl" : "h-12 w-12 rounded-2xl text-base";
  if (logoUrl && !failed) return <img loading="lazy" decoding="async" src={logoUrl} alt={`${school.name} logo`} onError={() => setFailed(true)} className={`${box} shrink-0 border-2 border-white bg-white object-contain p-1.5 shadow-lg`} />;
  return <span aria-label={`${school.name} emblem`} role="img" className={`relative grid ${box} shrink-0 place-items-center overflow-hidden font-black tracking-tight text-white shadow-lg ring-2 ring-white/70`} style={{ background: `linear-gradient(135deg, ${brand} 0%, #0ea5e9 55%, #8b5cf6 100%)` }}>
    <span className="absolute -right-3 -top-3 h-10 w-10 rounded-full bg-[#f59e0b]/70" aria-hidden />
    <span className="absolute -bottom-4 -left-2 h-10 w-10 rounded-full bg-[#ec4899]/50" aria-hidden />
    <span className="relative drop-shadow">{schoolMonogram(school.name)}</span>
  </span>;
}

export default function SchoolWebsite() {
  const [, params] = useRoute("/school/:shortCode");
  const shortCode = useMemo(() => params?.shortCode?.toUpperCase() ?? "", [params?.shortCode]);
  const site = trpc.nsos.website.publicSite.useQuery({ shortCode }, { enabled: !!shortCode });
  return <SchoolWebsitePage site={site} />;
}

export function SchoolWebsitePage({ site }: { site: SiteQuery }) {
  if (site.isLoading) return <main className="grid min-h-screen place-items-center bg-[#f5f6f1]"><Loader2 className="h-6 w-6 animate-spin text-[#0f5c4f]" /></main>;
  if (!site.data) return <main className="grid min-h-screen place-items-center bg-[#f5f6f1] p-5"><section className="max-w-md rounded-3xl border border-[#e0e5df] bg-white p-8 text-center shadow-sm"><School className="mx-auto h-7 w-7 text-[#0f5c4f]" /><h1 className="mt-4 text-xl font-semibold text-[#20342c]">School website unavailable</h1><p className="mt-2 text-sm leading-6 text-[#758079]">This school website is not published, the domain is not active, or the link is not recognised.</p></section></main>;
  return <SchoolWebsiteLayout site={site.data} />;
}

export function SchoolWebsitePreview({ school, website, admissionsEnabled, highlightedSection }: { school: { name: string; shortCode?: string; state?: string | null }; website: WebsitePreviewInput; admissionsEnabled: boolean; highlightedSection?: WebsitePreviewSection | null }) {
  const site: PublicSchoolSite = { school, website, admissionsUrl: admissionsEnabled ? `/apply/${school.shortCode ?? "school"}` : null };
  return <SchoolWebsiteLayout site={site} preview highlightedSection={highlightedSection} />;
}

export function SchoolWebsiteLayout({ site, preview = false, highlightedSection }: { site: PublicSchoolSite; preview?: boolean; highlightedSection?: WebsitePreviewSection | null }) {
  const { school, website, admissionsUrl } = site;
  const brand = safeBrandColor(website.primaryColor);
  const visualTheme = website.visualTheme ?? "modern";
  const theme = visualTheme === "academic"
    ? { shell: "bg-[#f7f5ef]", header: "border-b border-[#ded8c7] bg-[#fffdf7]/90", glow: "bg-[radial-gradient(circle_at_80%_0%,#e8dfc5_0%,transparent_36%)]" }
    : visualTheme === "community"
      ? { shell: "bg-[#faf5ee]", header: "border-b border-[#eadbc8] bg-[#fffaf4]/90", glow: "bg-[radial-gradient(circle_at_85%_5%,#f3d2aa_0%,transparent_38%)]" }
      : { shell: "bg-[#f5f7f4]", header: "border-b border-[#dce7df] bg-white/90", glow: "bg-[radial-gradient(circle_at_78%_0%,#d9eee5_0%,transparent_38%)]" };
  const previewOutline = (section: WebsitePreviewSection) =>
    preview && highlightedSection === section
      ? "rounded-2xl ring-2 ring-[#e1a62d] ring-offset-4 ring-offset-[#f5f7f4] shadow-[0_0_0_5px_rgba(225,166,45,.14)]"
      : "";
  const admissionAction = admissionsUrl
    ? preview
      ? <span className="inline-flex items-center gap-1 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-black/10" style={{ background: `linear-gradient(90deg, ${brand}, #0284c7)` }}>Apply now <ArrowUpRight className="h-4 w-4" /></span>
      : <a className="inline-flex items-center gap-1 rounded-full px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-black/10 transition hover:-translate-y-0.5" style={{ backgroundColor: brand }} href={admissionsUrl}>Apply now <ArrowUpRight className="h-4 w-4" /></a>
    : null;

  return <main className={`school-public-site min-h-full overflow-hidden text-[#15201c] ${theme.shell}`} data-visual-theme={visualTheme}>
    {preview && <div className="flex items-center justify-center gap-2 border-b border-[#d9e6dc] bg-[#edf6ef] px-4 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#276144]"><Eye className="h-3.5 w-3.5" />Live draft preview — not yet public</div>}

    <header className={`sticky top-0 z-20 backdrop-blur-xl ${theme.header}`}>
      <div aria-hidden className="h-1.5" style={{ background: `linear-gradient(90deg, ${brand}, #0ea5e9, #8b5cf6, #ec4899, #f59e0b)` }} />
      <div className={`mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8 ${previewOutline("brand")}`} data-preview-section="brand">
        <a href="#top" className="flex min-w-0 items-center gap-3">
          <SchoolEmblem school={school} logoUrl={website.logoUrl} brand={brand} />
          <div className="min-w-0"><p className="truncate text-sm font-bold tracking-[-.01em]">{school.name}</p><p className="mt-0.5 text-[9px] font-bold uppercase tracking-[.16em] text-[#758079]">{school.state ?? "Nigeria"}</p></div>
        </a>
        <nav className="hidden items-center gap-6 text-xs font-semibold text-[#5d6b64] md:flex" aria-label="School website">
          <a href="#about" className="transition hover:text-[#15201c]">About</a>
          <a href="#admissions" className="transition hover:text-[#15201c]">Admissions</a>
          <a href="#contact" className="transition hover:text-[#15201c]">Contact</a>
        </nav>
        {admissionAction}
      </div>
    </header>

    <section id="top" className={`relative isolate overflow-hidden text-white ${previewOutline("hero")}`} data-preview-section="hero" style={{ background: `radial-gradient(circle at 88% -10%, rgba(245,158,11,.55), transparent 34%), radial-gradient(circle at 8% 110%, rgba(236,72,153,.45), transparent 38%), linear-gradient(125deg, ${brand} 0%, #075985 48%, #5b21b6 100%)` }}>
      <div aria-hidden className="pointer-events-none absolute inset-0 opacity-25" style={{ backgroundImage: "radial-gradient(rgba(255,255,255,.75) 1.2px, transparent 1.2px)", backgroundSize: "26px 26px" }} />
      <div aria-hidden className="pointer-events-none absolute -right-24 top-16 h-72 w-72 rounded-full border-[28px] border-white/10" />
      <div aria-hidden className="pointer-events-none absolute -left-16 bottom-10 h-44 w-44 rounded-full bg-[#f59e0b]/25 blur-2xl" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-white shadow-sm backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-[#fcd34d]" />
            {visualTheme === "academic" ? "Education with purpose" : visualTheme === "community" ? "Together, we grow" : "Welcome to our school"}
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-[1.02] tracking-[-.04em] text-white drop-shadow-sm sm:text-6xl lg:text-[4.6rem]">
            {website.headline || `${school.name}: learning for a brighter future.`}
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">
            {website.introduction || "A school community focused on meaningful learning, confident young people, and a thoughtful foundation for the future."}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            {admissionAction}
            <a href="#about" className="rounded-full border border-white/40 bg-white px-5 py-2.5 text-sm font-bold text-[#173a30] shadow-lg transition hover:-translate-y-0.5">Explore the school</a>
          </div>
        </div>
        <div className="relative">
          {website.heroUrl && <div className="relative"><img loading="lazy" decoding="async" src={website.heroUrl} alt="School-provided website hero" className="aspect-[4/3] w-full rounded-[2rem] border-8 border-white object-cover shadow-2xl" /><div className="absolute -bottom-5 left-5"><SchoolEmblem school={school} logoUrl={website.logoUrl} brand={brand} size="lg" /></div></div>}
          {!website.heroUrl && <div className="relative min-h-[380px] overflow-hidden rounded-[2rem] border-4 border-white/70 p-8 text-white shadow-2xl" style={{ background: "linear-gradient(150deg, rgba(255,255,255,.22), rgba(255,255,255,.06))" }}>
            <div aria-hidden className="absolute -right-14 -top-14 h-56 w-56 rounded-full bg-[#f59e0b]/70" />
            <div aria-hidden className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-[#ec4899]/50" />
            <div aria-hidden className="absolute right-24 top-32 h-24 w-24 rotate-12 rounded-[2rem] bg-[#38bdf8]/60" />
            <div className="relative flex min-h-[320px] flex-col">
              <SchoolEmblem school={school} logoUrl={website.logoUrl} brand={brand} size="lg" />
              <div className="mt-auto">
                <p className="text-xs font-bold uppercase tracking-[.18em] text-[#fde68a]">The school community</p>
                <p className="mt-2 max-w-md text-3xl font-bold leading-tight tracking-[-.03em] text-white">A digital front door for families, learners and the wider community.</p>
                <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[#9a3412]"><BookOpen className="h-3.5 w-3.5" />Learn</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fef3c7] px-3 py-1.5 text-[#92400e]"><Users className="h-3.5 w-3.5" />Belong</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e0f2fe] px-3 py-1.5 text-[#075985]"><GraduationCap className="h-3.5 w-3.5" />Achieve</span>
                </div>
              </div>
            </div>
          </div>}
        </div>
      </div>
    </section>

    <section id="about" className="border-y border-[#e0e7e1] bg-white/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-7 sm:grid-cols-3 sm:px-8">
        <Info icon={School} label="School" value={school.name} accent={ACCENTS[1]} />
        <Info icon={MapPin} label="Campus" value={website.campusLocation || school.state || "Nigeria"} highlighted={previewOutline("location")} section="location" accent={ACCENTS[0]} />
        <Info icon={Phone} label="Connect" value={website.contactPhone || website.contactEmail || "Contact the school office"} highlighted={previewOutline("contact")} section="contact" accent={ACCENTS[2]} />
      </div>
    </section>

    {website.websiteContent?.about && <section className={`border-t border-[#e0e7e1] bg-white/80 ${previewOutline("about")}`} data-preview-section="about"><div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24"><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>About the school</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#1c3028]">What this school stands for</h2><p className="mt-6 max-w-4xl whitespace-pre-line text-base leading-8 text-[#5f6d66]">{website.websiteContent.about}</p></div></section>}
    {website.websiteContent?.principalMessage && <section className={`border-t border-[#e0e7e1] bg-[#f8faf7] ${previewOutline("principal")}`} data-preview-section="principal"><div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24"><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>A message from school leadership</p><blockquote className="mt-5 max-w-4xl text-2xl font-medium leading-10 tracking-[-.025em] text-[#24372f] sm:text-3xl">“{website.websiteContent.principalMessage}”</blockquote>{website.websiteContent.principalName && <p className="mt-6 text-sm font-bold text-[#31463d]">{website.websiteContent.principalName}{website.websiteContent.principalTitle ? `, ${website.websiteContent.principalTitle}` : ""}</p>}</div></section>}
    {!!website.websiteContent?.programmes?.length && <section className={`border-t border-[#e0e7e1] bg-white ${previewOutline("programmes")}`} data-preview-section="programmes"><div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24"><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>Academics & programmes</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#1c3028]">What learners can explore</h2><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{website.websiteContent.programmes.map((programme, index) => { const accent = ACCENTS[index % ACCENTS.length]; return <div key={programme + index} className="overflow-hidden rounded-2xl border border-[#e0e7e1] bg-white shadow-sm"><div aria-hidden className="h-2" style={{ background: `linear-gradient(90deg, ${accent}, ${ACCENTS[(index + 2) % ACCENTS.length]})` }} /><div className="p-6"><span className="inline-grid h-9 w-9 place-items-center rounded-full text-xs font-black text-white" style={{ backgroundColor: accent }}>{index + 1}</span><p className="mt-5 text-lg font-semibold leading-7 text-[#2b4036]">{programme}</p></div></div>; })}</div></div></section>}
    {!!website.websiteContent?.faqs?.length && <section className={`border-t border-[#e0e7e1] bg-[#f8faf7] ${previewOutline("faqs")}`} data-preview-section="faqs"><div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24"><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>Questions families ask</p><div className="mt-8 divide-y divide-[#dfe7e1] rounded-2xl border border-[#dfe7e1] bg-white">{website.websiteContent.faqs.map((faq, index) => <details key={faq.question + index} className="p-5"><summary className="cursor-pointer text-sm font-bold text-[#2b4036]">{faq.question}</summary><p className="mt-3 max-w-3xl text-sm leading-7 text-[#65736c]">{faq.answer}</p></details>)}</div></div></section>}
    <section id="admissions" className={`mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 ${previewOutline("admissions")}`} data-preview-section="admissions">
      <div className="grid overflow-hidden rounded-[2rem] text-white shadow-[0_30px_80px_rgba(17,45,36,.25)] lg:grid-cols-[1fr_.8fr]" style={{ background: `linear-gradient(125deg, ${brand} 0%, #075985 55%, #7c2d12 130%)` }}>
        <div className="p-8 sm:p-12 lg:p-16">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-[#fde68a]">Admissions</p>
          <h2 className="mt-4 max-w-2xl text-4xl font-semibold tracking-[-.055em] sm:text-5xl">A clear route from enquiry to enrolment.</h2>
          <p className="mt-6 max-w-xl text-sm leading-7 text-white/65">Families can discover the school, review its public information and use the secure NSOS admissions route when applications are open.</p>
          <div className="mt-8">{admissionAction || <span className="text-sm font-semibold text-white/50">Admissions are currently closed.</span>}</div>
        </div>
        <div className="border-t border-white/10 bg-white/[.03] p-8 sm:p-12 lg:border-l lg:border-t-0">
          <p className="text-xs font-bold uppercase tracking-[.16em] text-white/40">Why this matters</p>
          <div className="mt-6 space-y-5">
            <Feature title="Clear information" text="Give families the essentials before they need to call the office." />
            <Feature title="Secure applications" text="Move admissions into the protected NSOS workflow instead of exposing sensitive records." />
            <Feature title="School-owned identity" text="Keep the public experience branded around the institution, not the software underneath it." />
          </div>
        </div>
      </div>
    </section>

    <section id="contact" className="border-t border-[#e0e7e1] bg-[#f8faf7]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-14 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>Visit or contact us</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#1c3028]">Start a conversation with {school.name}.</h2></div>
        <div className="grid gap-3 text-sm text-[#536159] sm:grid-cols-2">
          {website.campusLocation && <span className="rounded-2xl border border-[#dce7df] bg-white px-4 py-3">{website.campusLocation}</span>}
          {website.contactPhone && <a href={`tel:${website.contactPhone}`} className="rounded-2xl border border-[#dce7df] bg-white px-4 py-3 font-semibold">{website.contactPhone}</a>}
          {website.contactEmail && <a href={`mailto:${website.contactEmail}`} className="rounded-2xl border border-[#dce7df] bg-white px-4 py-3 font-semibold">{website.contactEmail}</a>}
        </div>
      </div>
    </section>

    <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-10 text-xs text-[#758079] sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <span>Powered by NSOS · Nigerian School Operating System{typeof window !== "undefined" && isEnzonicStagingHost(window.location.hostname) ? <> · Staging hosted on <a href="https://enzonic.com" target="_blank" rel="noreferrer" className="font-semibold hover:text-[#31463d]">Enzonic</a> (Powered by Enzonic)</> : null}</span>
      <span className="flex flex-wrap gap-3">{website.websiteContent?.socialLinks?.map(link => <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className="font-semibold hover:text-[#31463d]">{link.label}</a>)}</span>
    </footer>
  </main>;
}

function Feature({ title, text }: { title: string; text: string }) {
  return <div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-sm leading-6 text-white/55">{text}</p></div>;
}

function Info({ icon: Icon, label, value, highlighted = "", section, accent = "#0ea5e9" }: { icon: typeof School; label: string; value: string; highlighted?: string; section?: WebsitePreviewSection; accent?: string }) { return <div className={`overflow-hidden rounded-2xl border border-[#e0e5df] bg-white shadow-sm ${highlighted}`} data-preview-section={section}><div aria-hidden className="h-1.5" style={{ background: `linear-gradient(90deg, ${accent}, #f59e0b)` }} /><div className="p-5"><span className="grid h-10 w-10 place-items-center rounded-xl text-white shadow" style={{ backgroundColor: accent }}><Icon className="h-5 w-5" /></span><p className="mt-4 text-[10px] font-bold uppercase tracking-[.13em] text-[#7a847e]">{label}</p><p className="mt-1 break-words text-sm font-bold text-[#24372f]">{value}</p></div></div>; }
