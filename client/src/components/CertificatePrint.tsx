import { trpc } from "@/lib/trpc";
import QRCode from "qrcode";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { certificateWording } from "../../../shared/certificatePrintCore";

const input = "min-h-11 w-full rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const label = "grid gap-1.5 text-xs font-semibold text-[#43534c]";

type Settings = {
  principalName: string;
  principalTitle: string;
  registrarName: string;
  tagline: string;
  issuedOn: string;
  signatureDataUrl: string;
  logoDataUrl: string;
  showClassification: boolean;
  showAverage: boolean;
};

function todayLagos() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
}

const emptySettings: Settings = {
  principalName: "", principalTitle: "", registrarName: "", tagline: "",
  issuedOn: todayLagos(), signatureDataUrl: "", logoDataUrl: "",
  showClassification: true, showAverage: false,
};

function loadSettings(schoolId: number): Settings {
  if (typeof window === "undefined") return emptySettings;
  try {
    const raw = window.localStorage.getItem(`nsos-certificate-print-settings-${schoolId}`);
    return raw ? { ...emptySettings, ...JSON.parse(raw) } : emptySettings;
  } catch {
    return emptySettings;
  }
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "S";
}

function QrImage({ payload, code }: { payload: string; code: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let live = true;
    QRCode.toDataURL(payload, { width: 200, margin: 1, errorCorrectionLevel: "M" })
      .then(url => { if (live) setSrc(url); })
      .catch(() => { if (live) setSrc(""); });
    return () => { live = false; };
  }, [payload]);
  return src
    ? <img src={src} alt={`Certificate verification QR code ${code}`} style={{ width: 78, height: 78, display: "block" }} />
    : <div style={{ width: 78, height: 78, display: "grid", placeItems: "center", border: "1px solid #d8e2d9", fontSize: 9, color: "#68776e", textAlign: "center", padding: 5 }}>QR loading</div>;
}

function ScaledCertificate({ children }: { children: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.34);
  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const update = () => setScale(Math.min(1, node.clientWidth / 1123));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={wrapRef} style={{ width: "100%", height: Math.round(794 * scale), overflow: "hidden" }}>
      <div style={{ width: 1123, transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}

export function PrintableCertificate({ cert, settings }: { cert: any; settings: Settings }) {
  const branding = cert.branding ?? {};
  const colour = branding.primaryColour || "#0f5c4f";
  const gold = "#b8912f";
  const logoUrl = settings.logoDataUrl || branding.logoUrl;
  const principalName = settings.principalName || branding.principalName || "";
  const principalTitle = settings.principalTitle || branding.principalTitle || "Principal";
  const tagline = settings.tagline || branding.tagline || "";
  const gate = cert.gate ?? { official: false, watermark: "DRAFT - NOT OFFICIAL", blockers: [] };
  const wording = certificateWording({
    pupilName: cert.pupil.name,
    className: cert.className,
    sessionName: cert.sessionName,
    cumulativeAverage: cert.cumulativeAverage,
    showClassification: settings.showClassification,
  });
  const issued = settings.issuedOn
    ? new Date(`${settings.issuedOn}T12:00:00`).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })
    : new Date().toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
  return (
    <article className="certificate-a4" style={{ position: "relative", width: 1123, height: 794, boxSizing: "border-box", background: "#fffdf6", color: "#17382e", fontFamily: "Arial, Helvetica, sans-serif", padding: 34, overflow: "hidden", boxShadow: "0 18px 50px rgba(16,45,35,0.16)" }}>
      <div style={{ position: "relative", height: "100%", boxSizing: "border-box", border: `3px solid ${colour}`, outline: `1px solid ${gold}`, outlineOffset: 7, padding: "34px 64px 30px", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", background: "radial-gradient(circle at 50% 38%, rgba(184,145,47,0.08), transparent 55%)" }}>
        {gate.watermark ? (
          <div aria-hidden="true" style={{ position: "absolute", top: "52%", left: "50%", transform: "translate(-50%,-50%) rotate(-18deg)", fontSize: 58, fontWeight: 900, letterSpacing: 3, color: "rgba(161,62,56,0.14)", whiteSpace: "nowrap", pointerEvents: "none" }}>{gate.watermark}</div>
        ) : null}
        <header style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          {logoUrl ? (
            <img src={logoUrl} alt={`${branding.schoolName} logo`} style={{ width: 74, height: 74, objectFit: "contain" }} />
          ) : (
            <div style={{ width: 74, height: 74, borderRadius: "50%", background: colour, color: "#fff", display: "grid", placeItems: "center", fontFamily: "Georgia, serif", fontSize: 26, fontWeight: 700, border: `3px solid ${gold}` }}>{initials(branding.schoolName ?? "School")}</div>
          )}
          <h1 style={{ margin: 0, fontFamily: "Georgia, serif", fontSize: 34, lineHeight: 1.1, color: colour }}>{branding.schoolName}</h1>
          {tagline ? <p style={{ margin: 0, fontSize: 13, fontStyle: "italic", color: "#68776e" }}>{tagline}</p> : null}
          {branding.address ? <p style={{ margin: 0, fontSize: 11, color: "#43534c" }}>{branding.address}{branding.contact ? `  ·  ${branding.contact}` : ""}</p> : null}
        </header>

        <div style={{ marginTop: 22, display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ width: 90, borderTop: `2px solid ${gold}` }} />
          <span style={{ color: gold, fontSize: 18 }}>✦</span>
          <span style={{ width: 90, borderTop: `2px solid ${gold}` }} />
        </div>
        <h2 style={{ margin: "10px 0 0", fontFamily: "Georgia, serif", fontSize: 44, letterSpacing: 2, color: "#17382e" }}>{wording.title}</h2>
        <p style={{ margin: "12px 0 0", fontSize: 15, color: "#68776e" }}>{wording.presentedTo}</p>
        <p style={{ margin: "6px 0 0", fontFamily: "Georgia, serif", fontSize: 46, fontWeight: 700, lineHeight: 1.15, color: colour, borderBottom: `1px solid ${gold}`, padding: "0 36px 10px" }}>{cert.pupil.name}</p>
        <p style={{ margin: "16px 0 0", maxWidth: 760, fontSize: 17, lineHeight: 1.65, color: "#24372f" }}>{wording.body}</p>
        <p style={{ margin: "10px 0 0", fontSize: 12, color: "#68776e" }}>
          Admission no: <strong style={{ color: "#17382e" }}>{cert.pupil.admissionNo}</strong>
          {settings.showClassification && wording.classification ? <>  ·  Classification: <strong style={{ color: "#17382e" }}>{wording.classification}</strong></> : null}
          {settings.showAverage && cert.cumulativeAverage !== null && cert.cumulativeAverage !== undefined ? <>  ·  Cumulative average: <strong style={{ color: "#17382e" }}>{cert.cumulativeAverage}%</strong></> : null}
          {cert.graduationYear ? <>  ·  Class of <strong style={{ color: "#17382e" }}>{cert.graduationYear}</strong></> : null}
        </p>

        <section style={{ marginTop: "auto", width: "100%", display: "grid", gridTemplateColumns: "1fr 150px 1fr 118px", gap: 34, alignItems: "end", textAlign: "center" }}>
          <div>
            <div style={{ height: 48, display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
              {settings.signatureDataUrl ? <img src={settings.signatureDataUrl} alt={`${principalTitle} signature`} style={{ maxHeight: 48, maxWidth: 220, objectFit: "contain" }} /> : null}
            </div>
            <div style={{ borderTop: "1px solid #43534c", paddingTop: 6, fontSize: 12 }}>
              <strong>{principalName || "Name"}</strong><br />
              <span style={{ color: "#68776e" }}>{principalTitle} signature and stamp</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
            <div style={{ width: 92, height: 92, borderRadius: "50%", border: `3px solid ${gold}`, outline: `1px dashed ${gold}`, outlineOffset: 4, display: "grid", placeItems: "center", color: colour, fontFamily: "Georgia, serif", fontWeight: 800, fontSize: 13, lineHeight: 1.25, padding: 10, boxSizing: "border-box" }}>
              {initials(branding.schoolName ?? "School")}<br />SEAL
            </div>
            <span style={{ fontSize: 10, color: "#68776e" }}>Issued {issued}</span>
          </div>
          <div>
            <div style={{ height: 48 }} />
            <div style={{ borderTop: "1px solid #43534c", paddingTop: 6, fontSize: 12 }}>
              <strong>{settings.registrarName || "Name"}</strong><br />
              <span style={{ color: "#68776e" }}>Registrar signature</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <QrImage payload={cert.verification.payload} code={cert.verification.code} />
            <span style={{ marginTop: 4, fontSize: 8.5, color: "#68776e", lineHeight: 1.4 }}>
              Scan to verify<br /><strong style={{ color: "#17382e", fontSize: 9.5 }}>{cert.verification.code}</strong>
            </span>
          </div>
        </section>
        <footer style={{ marginTop: 16, width: "100%", display: "flex", justifyContent: "space-between", gap: 16, fontSize: 9.5, color: "#68776e" }}>
          <span>Certificate reference: <strong style={{ color: "#17382e" }}>{cert.certificateReference}</strong></span>
          <span>{gate.official ? "Official approved graduate certificate. Confirm the verification code against the school record." : "Draft or withheld copy, not an official award."}</span>
        </footer>
      </div>
    </article>
  );
}

export function CertificatePrint({ schoolId, sessions, classes }: { schoolId: number; sessions: any[]; classes: any[] }) {
  const [sessionId, setSessionId] = useState("");
  const [classId, setClassId] = useState("");
  const [filter, setFilter] = useState<"official" | "all">("official");
  const [pupilId, setPupilId] = useState("");
  const [settings, setSettings] = useState<Settings>(() => loadSettings(schoolId));
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(`nsos-certificate-print-settings-${schoolId}`, JSON.stringify(settings));
    } catch {
      // Signature or logo may exceed device storage. Printing still works for this session.
    }
  }, [schoolId, settings]);

  const query = trpc.nsos.ops.certificatePrint.useQuery(
    { schoolId, sessionId: Number(sessionId || 0), classId: Number(classId || 0) },
    { enabled: Boolean(sessionId && classId) },
  );
  const all = query.data?.certificates ?? [];
  const certificates = useMemo(() => all.filter((cert: any) => {
    if (pupilId) return String(cert.studentId) === pupilId;
    return filter === "all" || cert.gate.official;
  }), [all, filter, pupilId]);
  const officialCount = certificates.filter((cert: any) => cert.gate.official).length;
  const branding = query.data?.branding;

  const upload = (key: "signatureDataUrl" | "logoDataUrl") => (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) return toast.error("Use a PNG, JPG or WEBP image.");
    if (file.size > 1_500_000) return toast.error("Image is too large. Use an image under 1.5 MB.");
    const reader = new FileReader();
    reader.onload = () => setSettings(current => ({ ...current, [key]: String(reader.result ?? "") }));
    reader.onerror = () => toast.error("Could not read that image.");
    reader.readAsDataURL(file);
  };

  const print = () => {
    const nodes = printRef.current?.querySelectorAll(".certificate-a4");
    if (!nodes?.length) return toast.error("Choose a session and final year class with certificates first.");
    const popup = window.open("", "_blank", "noopener,noreferrer");
    if (!popup) return toast.error("Allow pop-ups to print certificates.");
    const pages = Array.from(nodes).map(node => `<section class="page">${node.outerHTML}</section>`).join("");
    popup.document.write(`<!doctype html><html><head><title>Certificates</title><style>
      @page { size: A4 landscape; margin: 0; }
      * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      body { margin: 0; background: #fff; }
      .page { width: 297mm; height: 210mm; page-break-after: always; break-after: page; overflow: hidden; }
      .page:last-child { page-break-after: auto; break-after: auto; }
      .certificate-a4 { width: 297mm !important; height: 210mm !important; box-shadow: none !important; }
    </style></head><body>${pages}<script>
      Promise.all(Array.from(document.images).map(img => img.complete ? Promise.resolve() : new Promise(resolve => { img.onload = resolve; img.onerror = resolve; })))
        .then(() => setTimeout(() => window.print(), 250));
    </script></body></html>`);
    popup.document.close();
  };

  return (
    <section className="rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6" aria-label="Certificate print">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#17382e]">Certificate print</h3>
          <p className="mt-1 max-w-3xl text-xs leading-5 text-[#68776e]">
            Premium landscape A4 certificates with school logo, seal, principal signature, registrar line and QR verification.
            Official copies print only for approved graduates released by fee clearance or a recorded waiver.
            Draft and withheld copies are watermarked.
          </p>
        </div>
        {query.data ? (
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-[#e7f4ec] px-3 py-1.5 text-[#176145]">Official {query.data.summary.official}</span>
            <span className="rounded-full bg-[#fff3d6] px-3 py-1.5 text-[#7a5a10]">Withheld {query.data.summary.withheld}</span>
            <span className="rounded-full bg-[#eef1ef] px-3 py-1.5 text-[#52635a]">Draft {query.data.summary.draft}</span>
          </div>
        ) : null}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className={label}>Final session
          <select aria-label="Certificate session" className={input} value={sessionId} onChange={e => { setSessionId(e.target.value); setPupilId(""); }}>
            <option value="">Select session</option>
            {sessions.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className={label}>Final year class
          <select aria-label="Certificate final year class" className={input} value={classId} onChange={e => { setClassId(e.target.value); setPupilId(""); }}>
            <option value="">Select final year class</option>
            {classes.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className={label}>Print set
          <select aria-label="Certificate print set" className={input} value={filter} onChange={e => { setFilter(e.target.value as "official" | "all"); setPupilId(""); }}>
            <option value="official">Official certificates only</option>
            <option value="all">Whole class, including drafts</option>
          </select>
        </label>
        <label className={label}>One pupil, optional
          <select aria-label="Certificate pupil" className={input} value={pupilId} onChange={e => setPupilId(e.target.value)} disabled={!all.length}>
            <option value="">All in print set</option>
            {all.map((cert: any) => (
              <option key={cert.studentId} value={cert.studentId}>
                {cert.pupil.name} ({cert.gate.official ? "official" : cert.gate.label.toLowerCase()})
              </option>
            ))}
          </select>
        </label>
      </div>

      <details className="mt-4 rounded-xl border border-[#e0e5df] bg-[#fbfcfa] p-4">
        <summary className="min-h-11 cursor-pointer text-sm font-bold text-[#17382e]">Logo, signature and certificate settings</summary>
        <p className="mt-1 text-xs leading-5 text-[#68776e]">
          Logo and principal name come from school document and website settings when available.
          Uploaded signature and logo stay on this device for printing.
        </p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className={label}>Principal name
            <input className={input} value={settings.principalName} placeholder={branding?.principalName || "Principal name"}
              onChange={e => setSettings({ ...settings, principalName: e.target.value })} />
          </label>
          <label className={label}>Principal title
            <input className={input} value={settings.principalTitle} placeholder={branding?.principalTitle || "Principal"}
              onChange={e => setSettings({ ...settings, principalTitle: e.target.value })} />
          </label>
          <label className={label}>Registrar name
            <input className={input} value={settings.registrarName} placeholder="Registrar name"
              onChange={e => setSettings({ ...settings, registrarName: e.target.value })} />
          </label>
          <label className={label}>School motto or tagline
            <input className={input} value={settings.tagline} placeholder={branding?.tagline || "School motto"}
              onChange={e => setSettings({ ...settings, tagline: e.target.value })} />
          </label>
          <label className={label}>Date issued
            <input type="date" className={input} value={settings.issuedOn}
              onChange={e => setSettings({ ...settings, issuedOn: e.target.value })} />
          </label>
          <label className={label}>Principal signature image
            <input aria-label="Certificate principal signature image" type="file" accept="image/png,image/jpeg,image/webp" className={input} onChange={upload("signatureDataUrl")} />
          </label>
          <label className={label}>Logo override image
            <input aria-label="Certificate logo override image" type="file" accept="image/png,image/jpeg,image/webp" className={input} onChange={upload("logoDataUrl")} />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-[#43534c]">
            <input type="checkbox" checked={settings.showClassification} onChange={e => setSettings({ ...settings, showClassification: e.target.checked })} />
            Show classification
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-[#43534c]">
            <input type="checkbox" checked={settings.showAverage} onChange={e => setSettings({ ...settings, showAverage: e.target.checked })} />
            Show cumulative average
          </label>
          {(settings.signatureDataUrl || settings.logoDataUrl) ? (
            <button className="min-h-11 rounded-xl border border-[#d8e2d9] px-4 text-sm font-bold text-[#a13e38]"
              onClick={() => setSettings({ ...settings, signatureDataUrl: "", logoDataUrl: "" })}>
              Remove uploaded images
            </button>
          ) : null}
        </div>
      </details>

      {query.isLoading && sessionId && classId ? <p className="mt-4 text-sm text-[#68776e]">Preparing certificates...</p> : null}
      {query.error ? <p className="mt-4 rounded-xl bg-[#fff1e8] p-3 text-sm text-[#7a3b12]">{query.error.message}</p> : null}
      {query.data ? (
        <div className={`mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 text-sm ${officialCount === certificates.length && certificates.length ? "bg-[#eef6f0] text-[#24493a]" : "bg-[#fff7e8] text-[#7a3b12]"}`}>
          <p className="max-w-3xl text-xs leading-5">
            {query.data.summary.note} {certificates.length ? `Showing ${certificates.length} certificate${certificates.length === 1 ? "" : "s"}, ${officialCount} official.` : "No certificates match this print set."}
            {certificates[0]?.gate.blockers?.length ? ` ${certificates[0].gate.blockers.join(" ")}` : ""}
          </p>
          <button onClick={print} disabled={!certificates.length}
            className="min-h-11 rounded-xl bg-[#0f5c4f] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            {certificates.length > 1 ? `Print ${certificates.length} certificates` : officialCount ? "Print official certificate" : "Print draft preview"}
          </button>
        </div>
      ) : null}

      <div ref={printRef} className="mt-4 grid gap-6">
        {certificates.map((cert: any) => (
          <ScaledCertificate key={cert.studentId}>
            <PrintableCertificate cert={cert} settings={settings} />
          </ScaledCertificate>
        ))}
      </div>
      {!certificates.length && !query.isLoading ? (
        <p className="mt-4 rounded-xl bg-[#f7faf7] p-4 text-sm text-[#68776e]">
          Choose a final session and final year class to preview landscape A4 certificates here before printing or saving as PDF.
          Approve graduations in the Graduation engine first for official copies.
        </p>
      ) : null}
    </section>
  );
}
