import { trpc } from "@/lib/trpc";
import { ArrowUpRight, BookOpen, Eye, GraduationCap, Loader2, MapPin, Phone, School, Users } from "@/components/icons";
import { useEffect, useMemo, useState } from "react";
import { useRoute } from "wouter";
import { isEnzonicStagingHost } from "@/lib/hostRouting";

type SiteQuery = { data?: PublicSchoolSite; isLoading: boolean };
type PublicSchoolSite = {
  school: { name: string; shortCode?: string; state?: string | null };
  website: { headline?: string | null; introduction?: string | null; primaryColor?: string | null; campusLocation?: string | null; contactPhone?: string | null; contactEmail?: string | null; logoUrl?: string | null; heroUrl?: string | null; visualTheme?: "modern" | "academic" | "community" | null; websiteContent?: { showContact?: boolean; about?: string; principalName?: string; principalTitle?: string; principalMessage?: string; programmes?: string[]; faqs?: Array<{ question: string; answer: string }>; socialLinks?: Array<{ label: string; url: string }> } | null };
  admissionsUrl?: string | null;
  classes?: Array<{ name: string; level?: string | null; arm?: string | null }>;
  subjects?: Array<{ name: string }>;
  announcements?: Array<{ title: string; body: string; publishedAt?: string | Date | null }>;
  gallery?: Array<{ label: string; url: string }>;
};
type WebsitePreviewInput = { headline?: string; introduction?: string; primaryColor?: string; campusLocation?: string; contactPhone?: string; contactEmail?: string; logoUrl?: string | null; heroUrl?: string | null; visualTheme?: "modern" | "academic" | "community" | null; websiteContent?: PublicSchoolSite["website"]["websiteContent"] };
export type WebsitePreviewSection = "brand" | "hero" | "about" | "principal" | "programmes" | "classes" | "announcements" | "gallery" | "faqs" | "contact" | "location" | "admissions";

const ACCENTS = ["#0b6b4f", "#0b2350", "#0b6b4f", "#0b2350"];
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
  const box = size === "lg" ? "h-24 w-24 rounded-lg text-3xl" : "h-12 w-12 rounded-lg text-base";
  if (logoUrl && !failed) return <img loading="lazy" decoding="async" src={logoUrl} alt={`${school.name} logo`} onError={() => setFailed(true)} className={`${box} shrink-0 border-2 border-white bg-white object-contain p-1.5`} />;
  return <span aria-label={`${school.name} emblem`} role="img" className={`relative grid ${box} shrink-0 place-items-center overflow-hidden font-semibold tracking-tight text-white ring-2 ring-white/70`} style={{ background: `var(--brand,#0b2350)` }}>
    <span className="relative">{schoolMonogram(school.name)}</span>
  </span>;
}

export default function SchoolWebsite() {
  const [, params] = useRoute("/school/:shortCode");
  const shortCode = useMemo(() => params?.shortCode?.toUpperCase() ?? "", [params?.shortCode]);
  const site = trpc.nsos.website.publicSite.useQuery({ shortCode }, { enabled: !!shortCode });
  return <SchoolWebsitePage site={site} />;
}

export function SchoolWebsitePage({ site }: { site: SiteQuery }) {
  if (site.isLoading) return <main className="grid min-h-screen place-items-center bg-[#f0f3f7]"><Loader2 className="h-6 w-6 animate-spin text-[#0f5c4f]" /></main>;
  if (!site.data) return <main className="grid min-h-screen place-items-center bg-[#f0f3f7] p-5"><section className="max-w-md rounded-lg border border-[#dde7e4] bg-white p-8 text-center"><School className="mx-auto h-7 w-7 text-[#0f5c4f]" /><h1 className="mt-4 text-xl font-semibold text-[#0e4633]">School website unavailable</h1><p className="mt-2 text-sm leading-6 text-[#5b739a]">This school website is not published, the domain is not active, or the link is not recognised.</p></section></main>;
  return <SchoolWebsiteLayout site={site.data} />;
}

export function SchoolWebsitePreview({ school, website, admissionsEnabled, highlightedSection, publicData }: { school: { name: string; shortCode?: string; state?: string | null }; website: WebsitePreviewInput; admissionsEnabled: boolean; highlightedSection?: WebsitePreviewSection | null; publicData?: Pick<PublicSchoolSite, "classes" | "subjects" | "announcements" | "gallery"> }) {
  const site: PublicSchoolSite = { school, website, admissionsUrl: admissionsEnabled ? `/apply/${school.shortCode ?? "school"}` : null, ...publicData };
  return <SchoolWebsiteLayout site={site} preview highlightedSection={highlightedSection} />;
}

export function SchoolWebsiteLayout({ site, preview = false, highlightedSection }: { site: PublicSchoolSite; preview?: boolean; highlightedSection?: WebsitePreviewSection | null }) {
  const { school, website, admissionsUrl } = site;
  const brand = safeBrandColor(website.primaryColor);
  const visualTheme = website.visualTheme ?? "modern";
  const theme = visualTheme === "academic"
    ? { shell: "bg-[#eff2f7]", header: "border-b border-[#c4cfe1] bg-[#fffdf7]/90", glow: "bg-white" }
    : visualTheme === "community"
      ? { shell: "bg-[#faf5ee]", header: "border-b border-[#eadbc8] bg-[#fffaf4]/90", glow: "bg-white" }
      : { shell: "bg-[#f2f9f7]", header: "border-b border-[#d8ebe5] bg-white/90", glow: "bg-white" };
  const previewOutline = (section: WebsitePreviewSection) =>
    preview && highlightedSection === section
      ? "rounded-lg ring-2 ring-[#e1a62d] ring-offset-4 ring-offset-[#f2f9f7]"
      : "";
  const admissionAction = admissionsUrl
    ? preview
      ? <span className="inline-flex min-h-12 items-center gap-1 rounded-md px-5 py-3 text-sm font-bold text-white " style={{ background: `var(--brand,#0b2350)` }}>Apply now <ArrowUpRight className="h-4 w-4" /></span>
      : <a className="inline-flex min-h-12 items-center gap-1 rounded-md px-5 py-3 text-sm font-bold text-white  transition" style={{ backgroundColor: brand }} href={admissionsUrl}>Apply now <ArrowUpRight className="h-4 w-4" /></a>
    : null;

  return <main className={`school-public-site min-h-full overflow-hidden text-[#08162d] ${theme.shell}`} data-visual-theme={visualTheme}>
    {preview && <div className="flex items-center justify-center gap-2 border-b border-[#d5eae3] bg-[#ecf7f3] px-4 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#177153]"><Eye className="h-3.5 w-3.5" />Live draft preview. Not yet public.</div>}

    <header className={`sticky top-0 z-20 ${theme.header}`}>
      <div aria-hidden className="h-1.5" style={{ background: `var(--brand,#0b2350)` }} />
      <div className={`mx-auto flex max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8 ${previewOutline("brand")}`} data-preview-section="brand">
        <a href="#top" className="flex min-w-0 items-center gap-3">
          <SchoolEmblem school={school} logoUrl={website.logoUrl} brand={brand} />
          <div className="min-w-0"><p className="truncate text-sm font-bold tracking-[-.01em]">{school.name}</p><p className="mt-0.5 text-[9px] font-bold uppercase tracking-[.16em] text-[#5b739a]">{school.state ?? ""}</p></div>
        </a>
        <nav className="hidden items-center gap-6 text-xs font-semibold text-[#4a5e7e] md:flex" aria-label="School website">
          <a href="#about" className="inline-flex min-h-12 items-center transition hover:text-[#08162d]">About</a>
          <a href="#admissions" className="inline-flex min-h-12 items-center transition hover:text-[#08162d]">Admissions</a>
          {!!site.classes?.length && <a href="#classes" className="inline-flex min-h-12 items-center transition hover:text-[#08162d]">Classes</a>}{!!site.announcements?.length && <a href="#announcements" className="inline-flex min-h-12 items-center transition hover:text-[#08162d]">Announcements</a>}{website.websiteContent?.showContact !== false && <a href="#contact" className="inline-flex min-h-12 items-center transition hover:text-[#08162d]">Contact</a>}
        </nav>
        {admissionAction}
      </div>
    </header>

    <section id="top" className={`relative isolate overflow-hidden text-white ${previewOutline("hero")}`} data-preview-section="hero" style={{ backgroundColor: brand }}>
      
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-12 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.16em] text-white">
            
            {visualTheme === "academic" ? "Education with purpose" : visualTheme === "community" ? "Together, we grow" : "Welcome to our school"}
          </p>
          <h1 className="mt-6 max-w-4xl text-4xl font-bold leading-[1.02] tracking-[-.04em] text-white sm:text-5xl">
            {website.headline || school.name}
          </h1>
          {website.introduction && <p className="mt-7 max-w-2xl text-base leading-8 text-white/90 sm:text-lg">{website.introduction}</p>}
          <div className="mt-9 flex flex-wrap items-center gap-3">
            {admissionAction}
            <a href="#about" className="inline-flex min-h-12 items-center rounded-md border border-white/40 bg-white px-5 py-3 text-sm font-bold text-[#0e4331] transition">Explore the school</a>
          </div>
        </div>
        <div className="relative">
          {website.heroUrl && <div className="relative"><img loading="lazy" decoding="async" src={website.heroUrl} alt="School-provided website hero" className="aspect-[4/3] w-full rounded-lg border-8 border-white object-cover" /><div className="absolute -bottom-5 left-5"><SchoolEmblem school={school} logoUrl={website.logoUrl} brand={brand} size="lg" /></div></div>}
          {!website.heroUrl && <div className="flex min-h-[320px] flex-col justify-between rounded-lg border border-white/40 p-8 text-white" style={{ backgroundColor: brand }}>
            <SchoolEmblem school={school} logoUrl={website.logoUrl} brand={brand} size="lg" />
            <div><p className="text-sm font-semibold">{school.name}</p>{school.state && <p className="mt-1 text-sm text-white/80">{school.state}</p>}</div>
          </div>}
        </div>
      </div>
    </section>

    <section id="about" className="border-y border-[#ddeae6] bg-white/80">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-7 sm:grid-cols-3 sm:px-8">
        <Info icon={School} label="School" value={school.name} accent={ACCENTS[1]} />
        <Info icon={MapPin} label="Campus" value={website.campusLocation || school.state || "Not published"} highlighted={previewOutline("location")} section="location" accent={ACCENTS[0]} />
        <Info icon={Phone} label="Connect" value={website.websiteContent?.showContact === false ? "Not published" : website.contactPhone || website.contactEmail || "Not published"} highlighted={previewOutline("contact")} section="contact" accent={ACCENTS[2]} />
      </div>
    </section>

    {website.websiteContent?.about && <section className={`border-t border-[#ddeae6] bg-white/80 ${previewOutline("about")}`} data-preview-section="about"><div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24"><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>About the school</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#0d3f2e]">What this school stands for</h2><p className="mt-6 max-w-4xl whitespace-pre-line text-base leading-8 text-[#4b6081]">{website.websiteContent.about}</p></div></section>}
    {website.websiteContent?.principalMessage && <section className={`border-t border-[#ddeae6] bg-[#f6fbf9] ${previewOutline("principal")}`} data-preview-section="principal"><div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24"><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>A message from school leadership</p><blockquote className="mt-5 max-w-4xl text-2xl font-medium leading-10 tracking-[-.025em] text-[#0f264c] sm:text-3xl">“{website.websiteContent.principalMessage}”</blockquote>{website.websiteContent.principalName && <p className="mt-6 text-sm font-bold text-[#133264]">{website.websiteContent.principalName}{website.websiteContent.principalTitle ? `, ${website.websiteContent.principalTitle}` : ""}</p>}</div></section>}
    {!!website.websiteContent?.programmes?.length && <section className={`border-t border-[#ddeae6] bg-white ${previewOutline("programmes")}`} data-preview-section="programmes"><div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24"><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>Academics & programmes</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#0d3f2e]">What learners can explore</h2><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{website.websiteContent.programmes.map((programme, index) => { const accent = ACCENTS[index % ACCENTS.length]; return <div key={programme + index} className="overflow-hidden rounded-lg border border-[#ddeae6] bg-white"><div aria-hidden className="h-2" style={{ backgroundColor: accent }} /><div className="p-6"><span className="inline-grid h-9 w-9 place-items-center rounded-full text-xs font-semibold text-white" style={{ backgroundColor: accent }}>{index + 1}</span><p className="mt-5 text-lg font-semibold leading-7 text-[#112d5a]">{programme}</p></div></div>; })}</div></div></section>}
    {!!website.websiteContent?.faqs?.length && <section className={`border-t border-[#ddeae6] bg-[#f6fbf9] ${previewOutline("faqs")}`} data-preview-section="faqs"><div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-24"><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>Questions families ask</p><div className="mt-8 divide-y divide-[#dceae5] rounded-lg border border-[#dceae5] bg-white">{website.websiteContent.faqs.map((faq, index) => <details key={faq.question + index} className="p-5"><summary className="cursor-pointer text-sm font-bold text-[#112d5a]">{faq.question}</summary><p className="mt-3 max-w-3xl text-sm leading-7 text-[#506588]">{faq.answer}</p></details>)}</div></div></section>}
    {!!site.classes?.length && <section id="classes" className={`border-t border-[#ddeae6] bg-white ${previewOutline("classes")}`} data-preview-section="classes"><div className="mx-auto max-w-7xl px-5 py-16 sm:px-8"><h2 className="text-3xl font-semibold tracking-[-.03em] text-[#0b2350]">Classes</h2><ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{site.classes.map(item => <li key={item.name} className="rounded-lg border border-[#ddeae6] p-5"><p className="font-semibold text-[#0b2350]">{item.name}</p>{(item.level || item.arm) && <p className="mt-1 text-sm text-[#4d6076]">{[item.level, item.arm].filter(Boolean).join(" · ")}</p>}</li>)}</ul>{!!site.subjects?.length && <p className="mt-8 text-sm leading-7 text-[#4d6076]"><span className="font-semibold text-[#0b2350]">Subjects: </span>{site.subjects.map(item => item.name).join(", ")}</p>}</div></section>}
    {!!site.announcements?.length && <section id="announcements" className={`border-t border-[#ddeae6] bg-[#f6fbf9] ${previewOutline("announcements")}`} data-preview-section="announcements"><div className="mx-auto max-w-5xl px-5 py-16 sm:px-8"><h2 className="text-3xl font-semibold tracking-[-.03em] text-[#0b2350]">Announcements</h2><div className="mt-8 grid gap-4">{site.announcements.map(item => <article key={item.title + String(item.publishedAt ?? "")} className="rounded-lg border border-[#ddeae6] bg-white p-6"><h3 className="font-semibold text-[#0b2350]">{item.title}</h3>{item.publishedAt && <p className="mt-1 text-xs text-[#4d6076]">{new Date(item.publishedAt).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</p>}<p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#4d6076]">{item.body}</p></article>)}</div></div></section>}
    {!!site.gallery?.length && <section id="gallery" className={`border-t border-[#ddeae6] bg-white ${previewOutline("gallery")}`} data-preview-section="gallery"><div className="mx-auto max-w-7xl px-5 py-16 sm:px-8"><h2 className="text-3xl font-semibold tracking-[-.03em] text-[#0b2350]">Gallery</h2><div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{site.gallery.map(item => <figure key={item.url} className="overflow-hidden rounded-lg border border-[#ddeae6]"><img loading="lazy" decoding="async" src={item.url} alt={item.label} className="aspect-[4/3] w-full object-cover" /><figcaption className="p-4 text-sm font-medium text-[#0b2350]">{item.label}</figcaption></figure>)}</div></div></section>}
    <section id="admissions" className={`mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28 ${previewOutline("admissions")}`} data-preview-section="admissions">
      <div className="grid overflow-hidden rounded-lg text-white lg:grid-cols-[1fr_.8fr]" style={{ background: `var(--brand,#0b2350)` }}>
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

    {website.websiteContent?.showContact !== false && (website.campusLocation || website.contactPhone || website.contactEmail) && <section id="contact" className="border-t border-[#ddeae6] bg-[#f6fbf9]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-14 sm:px-8 lg:flex-row lg:items-end lg:justify-between">
        <div><p className="text-[10px] font-bold uppercase tracking-[.18em]" style={{ color: brand }}>Visit or contact us</p><h2 className="mt-3 text-3xl font-semibold tracking-[-.045em] text-[#0d3f2e]">Start a conversation with {school.name}.</h2></div>
        <div className="grid gap-3 text-sm text-[#435571] sm:grid-cols-2">
          {website.campusLocation && <span className="rounded-lg border border-[#d8ebe5] bg-white px-4 py-3">{website.campusLocation}</span>}
          {website.contactPhone && <a href={`tel:${website.contactPhone}`} className="rounded-lg border border-[#d8ebe5] bg-white px-4 py-3 font-semibold">{website.contactPhone}</a>}
          {website.contactEmail && <a href={`mailto:${website.contactEmail}`} className="rounded-lg border border-[#d8ebe5] bg-white px-4 py-3 font-semibold">{website.contactEmail}</a>}
        </div>
      </div>
    </section>}

    <footer className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-10 text-xs text-[#5b739a] sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <span>Powered by NSOS · Nigerian School Operating System{typeof window !== "undefined" && isEnzonicStagingHost(window.location.hostname) ? <> · Staging hosted on <a href="https://enzonic.com" target="_blank" rel="noreferrer" className="font-semibold hover:text-[#133264]">Enzonic</a> (Powered by Enzonic)</> : null}</span>
      <span className="flex flex-wrap gap-3">{website.websiteContent?.socialLinks?.map(link => <a key={link.label} href={link.url} target="_blank" rel="noreferrer" className="font-semibold hover:text-[#133264]">{link.label}</a>)}</span>
    </footer>
  </main>;
}

function Feature({ title, text }: { title: string; text: string }) {
  return <div><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-sm leading-6 text-white/55">{text}</p></div>;
}

function Info({ icon: Icon, label, value, highlighted = "", section, accent = "#0ea5e9" }: { icon: typeof School; label: string; value: string; highlighted?: string; section?: WebsitePreviewSection; accent?: string }) { return <div className={`overflow-hidden rounded-lg border border-[#dde7e4] bg-white ${highlighted}`} data-preview-section={section}><div aria-hidden className="h-1.5" style={{ background: `var(--brand,#0b2350)` }} /><div className="p-5"><span className="grid h-10 w-10 place-items-center rounded-md text-white shadow" style={{ backgroundColor: accent }}><Icon className="h-5 w-5" /></span><p className="mt-4 text-[10px] font-bold uppercase tracking-[.13em] text-[#5e77a0]">{label}</p><p className="mt-1 break-words text-sm font-bold text-[#0f264c]">{value}</p></div></div>; }
