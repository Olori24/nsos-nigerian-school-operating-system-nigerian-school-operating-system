import { trpc } from "@/lib/trpc";
import QRCode from "qrcode";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ordinal } from "../../../shared/reportCardPrintCore";

const input = "min-h-11 w-full rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const label = "grid gap-1.5 text-xs font-semibold text-[#43534c]";

type Settings = {
  principalName: string;
  principalTitle: string;
  tagline: string;
  nextTermStartsOn: string;
  signatureDataUrl: string;
  logoDataUrl: string;
  showPosition: boolean;
  showAttendance: boolean;
};

const emptySettings: Settings = {
  principalName: "", principalTitle: "", tagline: "", nextTermStartsOn: "",
  signatureDataUrl: "", logoDataUrl: "", showPosition: true, showAttendance: true,
};

function loadSettings(schoolId: number): Settings {
  if (typeof window === "undefined") return emptySettings;
  try {
    const raw = window.localStorage.getItem(`nsos-report-print-settings-${schoolId}`);
    return raw ? { ...emptySettings, ...JSON.parse(raw) } : emptySettings;
  } catch {
    return emptySettings;
  }
}

function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "S";
}

function fmt(value: number | null | undefined) {
  return value === null || value === undefined ? "-" : `${Number(value).toFixed(value % 1 ? 1 : 0)}%`;
}

function QrImage({ payload, code }: { payload: string; code: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let live = true;
    QRCode.toDataURL(payload, { width: 220, margin: 1, errorCorrectionLevel: "M" })
      .then(url => { if (live) setSrc(url); })
      .catch(() => { if (live) setSrc(""); });
    return () => { live = false; };
  }, [payload]);
  return src
    ? <img src={src} alt={`Verification QR code ${code}`} style={{ width: 92, height: 92, display: "block" }} />
    : <div style={{ width: 92, height: 92, display: "grid", placeItems: "center", border: "1px solid #d8e2d9", fontSize: 10, color: "#68776e", textAlign: "center", padding: 6 }}>QR loading</div>;
}

function ScaledCard({ children }: { children: React.ReactNode }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.45);
  useEffect(() => {
    const node = wrapRef.current;
    if (!node) return;
    const update = () => setScale(Math.min(1, node.clientWidth / 794));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={wrapRef} style={{ width: "100%", height: Math.round(1123 * scale), overflow: "hidden" }}>
      <div style={{ width: 794, transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}

export function PrintableCard({ card, settings }: { card: any; settings: Settings }) {
  const branding = card.branding ?? {};
  const colour = branding.primaryColour || "#0f5c4f";
  const logoUrl = settings.logoDataUrl || branding.logoUrl;
  const principalName = settings.principalName || branding.principalName || "";
  const principalTitle = settings.principalTitle || branding.principalTitle || "Principal";
  const tagline = settings.tagline || branding.tagline || "";
  const nextTerm = settings.nextTermStartsOn || card.nextTermStartsOn || "";
  const gate = card.printGate ?? { official: false, watermark: "DRAFT - NOT OFFICIAL", blockers: [] };
  const attendance = card.attendance;
  const generated = new Date().toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
  const cell: React.CSSProperties = { border: "1px solid #dfe5df", padding: "7px 8px", fontSize: 12, color: "#24372f", verticalAlign: "middle" };
  const headCell: React.CSSProperties = { ...cell, background: colour, color: "#ffffff", fontSize: 10, letterSpacing: 0.6, textTransform: "uppercase", fontWeight: 700 };
  return (
    <article className="report-a4" style={{ position: "relative", width: 794, minHeight: 1123, boxSizing: "border-box", background: "#ffffff", color: "#17382e", fontFamily: "Arial, Helvetica, sans-serif", padding: "42px 46px 36px", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 18px 50px rgba(16,45,35,0.14)" }}>
      {gate.watermark ? (
        <div aria-hidden="true" style={{ position: "absolute", top: "46%", left: "50%", transform: "translate(-50%,-50%) rotate(-24deg)", fontSize: 54, fontWeight: 900, letterSpacing: 3, color: "rgba(161,62,56,0.13)", whiteSpace: "nowrap", pointerEvents: "none" }}>{gate.watermark}</div>
      ) : null}
      <header style={{ display: "flex", gap: 18, alignItems: "center", borderBottom: `4px solid ${colour}`, paddingBottom: 16 }}>
        {logoUrl ? (
          <img src={logoUrl} alt={`${branding.schoolName} logo`} style={{ width: 82, height: 82, objectFit: "contain", flexShrink: 0 }} />
        ) : (
          <div style={{ width: 82, height: 82, borderRadius: "50%", background: colour, color: "#fff", display: "grid", placeItems: "center", fontFamily: "Georgia, serif", fontSize: 28, fontWeight: 700, flexShrink: 0 }}>{initials(branding.schoolName ?? "School")}</div>
        )}
        <div style={{ flex: 1, textAlign: "center" }}>
          <h1 style={{ margin: 0, fontFamily: "Georgia, serif", fontSize: 30, lineHeight: 1.12, color: colour }}>{branding.schoolName}</h1>
          {tagline ? <p style={{ margin: "5px 0 0", fontSize: 12, fontStyle: "italic", color: "#68776e" }}>{tagline}</p> : null}
          {branding.address ? <p style={{ margin: "4px 0 0", fontSize: 11, color: "#43534c" }}>{branding.address}</p> : null}
          {branding.contact ? <p style={{ margin: "2px 0 0", fontSize: 11, color: "#43534c" }}>{branding.contact}</p> : null}
        </div>
        <div style={{ width: 82, flexShrink: 0, textAlign: "center" }}>
          <div style={{ border: `2px solid ${colour}`, borderRadius: 10, padding: "8px 4px" }}>
            <div style={{ fontSize: 9, letterSpacing: 1.2, color: "#68776e", fontWeight: 700 }}>AVERAGE</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: colour }}>{fmt(card.average)}</div>
          </div>
        </div>
      </header>

      <div style={{ textAlign: "center", marginTop: 16 }}>
        <h2 style={{ margin: 0, fontSize: 19, letterSpacing: 3, color: "#17382e" }}>TERM REPORT CARD</h2>
        <p style={{ margin: "5px 0 0", fontSize: 12, color: "#68776e" }}>
          {[card.termName, card.sessionName ? `${card.sessionName} session` : ""].filter(Boolean).join("  ·  ")}
          {gate.official ? "  ·  Official copy" : "  ·  Draft preview"}
        </p>
      </div>

      <section style={{ display: "flex", gap: 16, alignItems: "center", background: "#f7faf7", border: "1px solid #e0e5df", borderRadius: 14, padding: 14, marginTop: 16 }}>
        {card.pupil.avatarUrl ? (
          <img src={card.pupil.avatarUrl} alt={card.pupil.name} style={{ width: 64, height: 64, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
        ) : (
          <div style={{ width: 64, height: 64, borderRadius: "50%", background: "#dcefe1", color: colour, display: "grid", placeItems: "center", fontSize: 20, fontWeight: 800, flexShrink: 0 }}>{initials(card.pupil.name)}</div>
        )}
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", gap: "6px 14px", fontSize: 12 }}>
          <div><span style={{ color: "#68776e" }}>Pupil: </span><strong>{card.pupil.name}</strong></div>
          <div><span style={{ color: "#68776e" }}>Admission no: </span><strong>{card.pupil.admissionNo}</strong></div>
          <div><span style={{ color: "#68776e" }}>Class: </span><strong>{card.className}</strong></div>
          {settings.showPosition ? <div><span style={{ color: "#68776e" }}>Position: </span><strong>{ordinal(card.position)} of {card.classSize}</strong></div> : <div />}
          {settings.showAttendance ? (
            <div><span style={{ color: "#68776e" }}>Attendance: </span><strong>{attendance ? `${attendance.present + attendance.late} of ${attendance.total} days (${fmt(attendance.presentRate)})` : "Not recorded"}</strong></div>
          ) : <div />}
          <div><span style={{ color: "#68776e" }}>Class teacher: </span><strong>{card.classTeacherName || "Not assigned"}</strong></div>
        </div>
      </section>

      <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 16 }}>
        <thead>
          <tr>
            <th style={{ ...headCell, textAlign: "left" }}>Subject</th>
            <th style={headCell}>CA</th>
            <th style={headCell}>Exam</th>
            <th style={headCell}>Total</th>
            <th style={headCell}>Grade</th>
            {settings.showPosition ? <th style={headCell}>Position</th> : null}
            <th style={{ ...headCell, textAlign: "left" }}>Remark</th>
          </tr>
        </thead>
        <tbody>
          {card.subjectRows.map((row: any, index: number) => (
            <tr key={`${row.subject}-${index}`} style={{ background: index % 2 ? "#fbfcfa" : "#ffffff" }}>
              <td style={{ ...cell, fontWeight: 700 }}>{row.subject}{row.missing ? <span style={{ color: "#a13e38", fontWeight: 400 }}> ({row.missing} missing)</span> : null}</td>
              <td style={{ ...cell, textAlign: "center" }}>{fmt(row.ca)}</td>
              <td style={{ ...cell, textAlign: "center" }}>{fmt(row.exam)}</td>
              <td style={{ ...cell, textAlign: "center", fontWeight: 800, color: colour }}>{fmt(row.total)}</td>
              <td style={{ ...cell, textAlign: "center", fontWeight: 800 }}>{row.grade}</td>
              {settings.showPosition ? <td style={{ ...cell, textAlign: "center" }}>{ordinal(row.position)}</td> : null}
              <td style={cell}>{row.remark}</td>
            </tr>
          ))}
          {!card.subjectRows.length ? (
            <tr><td style={cell} colSpan={settings.showPosition ? 7 : 6}>No subjects or assessments recorded for this term and class yet.</td></tr>
          ) : null}
        </tbody>
      </table>
      <p style={{ margin: "7px 0 0", fontSize: 10, color: "#68776e" }}>CA and Exam are weighted percentages from the assessments recorded in School OS. Total is the weighted subject result.</p>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, marginTop: 14 }}>
        {[
          ["Term average", fmt(card.average)],
          ["Class position", settings.showPosition ? `${ordinal(card.position)} of ${card.classSize}` : "Hidden"],
          ["Attendance", settings.showAttendance && attendance ? fmt(attendance.presentRate) : "Not shown"],
          ["Subjects", String(card.subjectRows.length)],
        ].map(([name, value]) => (
          <div key={name} style={{ border: "1px solid #e0e5df", borderRadius: 12, padding: "10px 12px", background: "#ffffff" }}>
            <div style={{ fontSize: 9, letterSpacing: 1, color: "#68776e", fontWeight: 700, textTransform: "uppercase" }}>{name}</div>
            <div style={{ marginTop: 4, fontSize: 17, fontWeight: 800, color: "#17382e" }}>{value}</div>
          </div>
        ))}
      </section>


      <section style={{ marginTop: 14, border: `1px solid ${colour}`, borderRadius: 14, overflow: "hidden" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, background: colour, color: "#ffffff", padding: "10px 14px" }}>
          <div>
            <div style={{ fontSize: 9, letterSpacing: 1.2, fontWeight: 800, textTransform: "uppercase", opacity: 0.85 }}>Cumulative average{card.sessionName ? ` · ${card.sessionName} session` : ""}</div>
            <div style={{ marginTop: 2, fontSize: 11, opacity: 0.92 }}>
              {card.cumulative?.note ?? "Cumulative average is not available yet."}
            </div>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div style={{ fontSize: 28, lineHeight: 1, fontWeight: 900 }}>{fmt(card.cumulative?.average)}</div>
            <div style={{ marginTop: 4, fontSize: 10, opacity: 0.92 }}>
              {card.cumulative?.termsCounted ?? 0} term{(card.cumulative?.termsCounted ?? 0) === 1 ? "" : "s"} counted
              {settings.showPosition && card.cumulative?.position ? ` · Position ${ordinal(card.cumulative.position)} of ${card.classSize}` : ""}
            </div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1.15fr 1fr", gap: 0 }}>
          <div style={{ padding: "10px 14px", borderRight: "1px solid #e0e5df" }}>
            <div style={{ fontSize: 9, letterSpacing: 1, color: "#68776e", fontWeight: 800, textTransform: "uppercase" }}>Term breakdown</div>
            {(card.cumulative?.breakdown ?? []).length ? (
              <table style={{ width: "100%", borderCollapse: "collapse", marginTop: 6 }}>
                <tbody>
                  {card.cumulative.breakdown.map((term: any) => (
                    <tr key={term.termId} style={{ borderBottom: "1px solid #eef2ee" }}>
                      <td style={{ padding: "5px 0", fontSize: 11, fontWeight: term.isCurrent ? 800 : 600, color: "#24372f" }}>
                        {term.termName}{term.isCurrent ? " (this term)" : ""}
                      </td>
                      <td style={{ padding: "5px 0", fontSize: 11, fontWeight: 800, textAlign: "right", color: term.counted ? colour : "#68776e" }}>
                        {fmt(term.average)}
                      </td>
                      <td style={{ padding: "5px 0 5px 10px", fontSize: 10, textAlign: "right", color: "#68776e" }}>
                        {term.counted ? "Counted" : term.reason === "not_published" ? "Not published, excluded" : term.reason === "no_scores" ? "No scores, excluded" : "Future term"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : <p style={{ margin: "6px 0 0", fontSize: 11, color: "#68776e" }}>No term breakdown yet.</p>}
            {card.cumulative?.trendPoints !== null && card.cumulative?.trendPoints !== undefined ? (
              <p style={{ margin: "8px 0 0", fontSize: 11, color: "#43534c" }}>
                Trend: <strong style={{ color: card.cumulative.trendPoints >= 0 ? colour : "#a13e38" }}>
                  {card.cumulative.trendPoints > 0 ? "+" : ""}{card.cumulative.trendPoints} points
                </strong> against the previous counted term.
              </p>
            ) : null}
          </div>
          <div style={{ padding: "10px 14px" }}>
            <div style={{ fontSize: 9, letterSpacing: 1, color: "#68776e", fontWeight: 800, textTransform: "uppercase" }}>Subject cumulative</div>
            {(card.cumulative?.subjects ?? []).length ? (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5px 14px", marginTop: 7 }}>
                {card.cumulative.subjects.map((subject: any) => (
                  <div key={subject.subjectId} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 11, borderBottom: "1px solid #eef2ee", paddingBottom: 4 }}>
                    <span style={{ color: "#24372f" }}>{subject.subject}</span>
                    <strong style={{ color: colour }}>{fmt(subject.average)}</strong>
                  </div>
                ))}
              </div>
            ) : <p style={{ margin: "6px 0 0", fontSize: 11, color: "#68776e" }}>No subject cumulative average yet.</p>}
            <p style={{ margin: "8px 0 0", fontSize: 10, lineHeight: 1.5, color: "#68776e" }}>
              Earlier terms count only after publication. Missing scores are excluded, never counted as zero.
            </p>
          </div>
        </div>
      </section>

      {card.gradeScales?.length ? (
        <p style={{ margin: "12px 0 0", fontSize: 10, color: "#43534c" }}>
          <strong>Grade scale: </strong>
          {card.gradeScales.map((s: any) => `${s.label} ${Math.floor(s.minPercentage)} to ${Math.ceil(s.maxPercentage)}%`).join("  ·  ")}
        </p>
      ) : null}

      <section style={{ marginTop: 14 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
          <h3 style={{ margin: 0, fontSize: 12, letterSpacing: 1.2, textTransform: "uppercase", color: "#17382e" }}>Affective and psychomotor traits</h3>
          <span style={{ fontSize: 10, color: "#68776e" }}>Scale: 5 Excellent · 4 Very good · 3 Good · 2 Fair · 1 Needs support</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 8 }}>
          {[
            { title: "Affective", rows: card.traits?.affective ?? [], average: card.traits?.affectiveAverage, remark: card.traits?.affectiveRemark },
            { title: "Psychomotor", rows: card.traits?.psychomotor ?? [], average: card.traits?.psychomotorAverage, remark: card.traits?.psychomotorRemark },
          ].map(group => (
            <div key={group.title} style={{ border: "1px solid #dfe5df", borderRadius: 12, overflow: "hidden" }}>
              <div style={{ display: "flex", justifyContent: "space-between", background: colour, color: "#ffffff", padding: "7px 10px", fontSize: 11, fontWeight: 800, letterSpacing: 0.8, textTransform: "uppercase" }}>
                <span>{group.title}</span>
                <span>{group.average ? `${group.average} of 5` : "Not assessed"}</span>
              </div>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <tbody>
                  {group.rows.map((row: any, index: number) => (
                    <tr key={row.key} style={{ background: index % 2 ? "#fbfcfa" : "#ffffff" }}>
                      <td style={{ padding: "5px 10px", fontSize: 11, color: "#24372f", borderBottom: "1px solid #eef2ee" }}>{row.label}</td>
                      <td style={{ padding: "5px 10px", fontSize: 11, fontWeight: 800, textAlign: "right", color: row.rating ? colour : "#68776e", borderBottom: "1px solid #eef2ee" }}>
                        {row.rating ? `${row.rating} of 5` : "Not assessed"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ margin: 0, padding: "7px 10px", fontSize: 11, color: "#43534c", background: "#f7faf7" }}>
                <strong>Remark:</strong> {group.remark ?? "Not yet assessed."}
              </p>
            </div>
          ))}
        </div>
        {card.traits?.teacherNote ? (
          <p style={{ margin: "8px 0 0", fontSize: 11, lineHeight: 1.5, color: "#43534c" }}>
            <strong>Teacher note:</strong> {card.traits.teacherNote}
          </p>
        ) : null}
        {!card.traits?.complete ? (
          <p style={{ margin: "6px 0 0", fontSize: 10, color: "#68776e" }}>
            Traits rated: {card.traits?.assessedCount ?? 0} of {card.traits?.totalTraits ?? 14}. Unrated traits are shown as not assessed.
          </p>
        ) : null}
      </section>

      <section style={{ marginTop: 14, borderLeft: `4px solid ${colour}`, background: "#f7faf7", padding: "11px 14px" }}>
        <div style={{ fontSize: 9, letterSpacing: 1, color: "#68776e", fontWeight: 700, textTransform: "uppercase" }}>School remark</div>
        <p style={{ margin: "4px 0 0", fontSize: 13, lineHeight: 1.5 }}>{card.remark}</p>
        {nextTerm ? <p style={{ margin: "6px 0 0", fontSize: 12 }}>Next term begins: <strong>{new Date(`${nextTerm}T12:00:00`).toLocaleDateString("en-NG", { day: "numeric", month: "long", year: "numeric" })}</strong></p> : null}
      </section>

      <section style={{ display: "grid", gridTemplateColumns: "1fr 1fr 128px", gap: 24, alignItems: "end", marginTop: "auto", paddingTop: 34 }}>
        <div>
          <div style={{ height: 52, display: "flex", alignItems: "flex-end" }}>
            {settings.signatureDataUrl ? <img src={settings.signatureDataUrl} alt={`${principalTitle} signature`} style={{ maxHeight: 52, maxWidth: 210, objectFit: "contain" }} /> : null}
          </div>
          <div style={{ borderTop: "1px solid #43534c", paddingTop: 6, fontSize: 12 }}>
            <strong>{principalName || "Name"}</strong><br />
            <span style={{ color: "#68776e" }}>{principalTitle} signature and stamp</span>
          </div>
        </div>
        <div>
          <div style={{ height: 52 }} />
          <div style={{ borderTop: "1px solid #43534c", paddingTop: 6, fontSize: 12 }}>
            <strong>{card.classTeacherName || "Name"}</strong><br />
            <span style={{ color: "#68776e" }}>Class teacher signature</span>
          </div>
        </div>
        <div style={{ textAlign: "center" }}>
          <QrImage payload={card.verification.payload} code={card.verification.code} />
          <div style={{ marginTop: 5, fontSize: 9, color: "#68776e", lineHeight: 1.45 }}>
            Scan to verify<br /><strong style={{ color: "#17382e", fontSize: 10 }}>{card.verification.code}</strong>
          </div>
        </div>
      </section>

      <footer style={{ marginTop: 22, borderTop: "1px solid #e0e5df", paddingTop: 9, display: "flex", justifyContent: "space-between", gap: 16, fontSize: 9, color: "#68776e" }}>
        <span>Generated by School OS on {generated}. Confirm the verification code against the school record.</span>
        <span>{gate.official ? "Official published result" : "Draft, not official"}</span>
      </footer>
    </article>
  );
}

export function ReportCardPrint({ schoolId, students, terms, classes }: { schoolId: number; students: any[]; terms: any[]; classes: any[] }) {
  const [mode, setMode] = useState<"single" | "class">("single");
  const [studentId, setStudentId] = useState("");
  const [classId, setClassId] = useState("");
  const [termId, setTermId] = useState("");
  const [settings, setSettings] = useState<Settings>(() => loadSettings(schoolId));
  const printRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(`nsos-report-print-settings-${schoolId}`, JSON.stringify(settings));
    } catch {
      // Signature or logo may exceed device storage. Printing still works for this session.
    }
  }, [schoolId, settings]);

  const single = trpc.nsos.results.reportCard.useQuery(
    { schoolId, studentId: Number(studentId || 0), termId: Number(termId || 0) },
    { enabled: mode === "single" && !!studentId && !!termId },
  );
  const batch = trpc.nsos.results.reportCardBatch.useQuery(
    { schoolId, classId: Number(classId || 0), termId: Number(termId || 0) },
    { enabled: mode === "class" && !!classId && !!termId },
  );
  const cards = useMemo(() => {
    if (mode === "single") return single.data?.printable ? [single.data.printable] : [];
    return batch.data?.cards ?? [];
  }, [mode, single.data, batch.data]);
  const query = mode === "single" ? single : batch;
  const officialCount = cards.filter((card: any) => card.printGate?.official).length;
  const branding = cards[0]?.branding;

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
    const nodes = printRef.current?.querySelectorAll(".report-a4");
    if (!nodes?.length) return toast.error("Choose a pupil or class and term first.");
    const popup = window.open("", "_blank", "noopener,noreferrer");
    if (!popup) return toast.error("Allow pop-ups to print report cards.");
    const pages = Array.from(nodes).map(node => `<section class="page">${node.outerHTML}</section>`).join("");
    popup.document.write(`<!doctype html><html><head><title>Report cards</title><style>
      @page { size: A4; margin: 0; }
      * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
      body { margin: 0; background: #fff; }
      .page { width: 210mm; min-height: 297mm; page-break-after: always; break-after: page; overflow: hidden; }
      .page:last-child { page-break-after: auto; break-after: auto; }
      .report-a4 { width: 210mm !important; min-height: 297mm !important; box-shadow: none !important; }
    </style></head><body>${pages}<script>
      Promise.all(Array.from(document.images).map(img => img.complete ? Promise.resolve() : new Promise(resolve => { img.onload = resolve; img.onerror = resolve; })))
        .then(() => setTimeout(() => window.print(), 250));
    </script></body></html>`);
    popup.document.close();
  };

  return (
    <section className="rounded-[1.2rem] border border-[#e0e5df] bg-white p-5 shadow-sm sm:p-6" aria-label="Report card print">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-[#17382e]">Report card print</h3>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-[#68776e]">
            Premium A4 cards with cumulative average, school logo, principal signature, class teacher line and QR verification.
            Official copies print only after results are published with complete scores. Anything else is marked draft.
          </p>
        </div>
        <div className="flex rounded-xl bg-[#f1f4f0] p-1" role="tablist" aria-label="Print mode">
          {(["single", "class"] as const).map(item => (
            <button key={item} role="tab" aria-selected={mode === item} onClick={() => setMode(item)}
              className={`min-h-11 rounded-lg px-4 text-sm font-bold ${mode === item ? "bg-[#0f5c4f] text-white" : "text-[#43534c]"}`}>
              {item === "single" ? "One pupil" : "Whole class"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {mode === "single" ? (
          <label className={label}>Pupil
            <select aria-label="Report pupil" className={input} value={studentId} onChange={e => setStudentId(e.target.value)}>
              <option value="">Select pupil</option>
              {students.map((student: any) => <option key={student.id} value={student.id}>{student.firstName} {student.lastName} ({student.admissionNo})</option>)}
            </select>
          </label>
        ) : (
          <label className={label}>Class
            <select aria-label="Report class" className={input} value={classId} onChange={e => setClassId(e.target.value)}>
              <option value="">Select class</option>
              {classes.map((item: any) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
        )}
        <label className={label}>Term
          <select aria-label="Report term" className={input} value={termId} onChange={e => setTermId(e.target.value)}>
            <option value="">Select term</option>
            {terms.map((term: any) => <option key={term.id} value={term.id}>{term.name}</option>)}
          </select>
        </label>
        <div className="flex items-end">
          <button onClick={print} disabled={!cards.length}
            className="min-h-11 w-full rounded-xl bg-[#0f5c4f] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
            {mode === "class" && cards.length ? `Print ${cards.length} report cards` : officialCount ? "Print official report card" : "Print draft preview"}
          </button>
        </div>
      </div>

      <details className="mt-4 rounded-xl border border-[#e0e5df] bg-[#fbfcfa] p-4">
        <summary className="min-h-11 cursor-pointer text-sm font-bold text-[#17382e]">Logo, signature and print settings</summary>
        <p className="mt-1 text-xs leading-5 text-[#68776e]">
          Logo and principal name come from your school document and website settings when available.
          Uploaded signature and logo stay on this device for printing. They are not sent to parents.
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
          <label className={label}>School motto or tagline
            <input className={input} value={settings.tagline} placeholder={branding?.tagline || "School motto"}
              onChange={e => setSettings({ ...settings, tagline: e.target.value })} />
          </label>
          <label className={label}>Principal signature image
            <input aria-label="Principal signature image" type="file" accept="image/png,image/jpeg,image/webp" className={input} onChange={upload("signatureDataUrl")} />
          </label>
          <label className={label}>Logo override image
            <input aria-label="Logo override image" type="file" accept="image/png,image/jpeg,image/webp" className={input} onChange={upload("logoDataUrl")} />
          </label>
          <label className={label}>Next term begins
            <input type="date" className={input} value={settings.nextTermStartsOn}
              onChange={e => setSettings({ ...settings, nextTermStartsOn: e.target.value })} />
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-[#43534c]">
            <input type="checkbox" checked={settings.showPosition} onChange={e => setSettings({ ...settings, showPosition: e.target.checked })} />
            Show positions
          </label>
          <label className="flex min-h-11 items-center gap-2 text-sm font-semibold text-[#43534c]">
            <input type="checkbox" checked={settings.showAttendance} onChange={e => setSettings({ ...settings, showAttendance: e.target.checked })} />
            Show attendance
          </label>
          {(settings.signatureDataUrl || settings.logoDataUrl) ? (
            <button className="min-h-11 rounded-xl border border-[#d8e2d9] px-4 text-sm font-bold text-[#a13e38]"
              onClick={() => setSettings({ ...settings, signatureDataUrl: "", logoDataUrl: "" })}>
              Remove uploaded images
            </button>
          ) : null}
        </div>
      </details>

      {query.isLoading && termId && (studentId || classId) ? <p className="mt-4 text-sm text-[#68776e]">Preparing report cards...</p> : null}
      {query.error ? <p className="mt-4 rounded-xl bg-[#fff1e8] p-3 text-sm text-[#7a3b12]">{query.error.message}</p> : null}
      {cards.length ? (
        <div className={`mt-4 rounded-xl p-3 text-sm ${officialCount === cards.length ? "bg-[#eef6f0] text-[#24493a]" : "bg-[#fff7e8] text-[#7a3b12]"}`}>
          {officialCount === cards.length
            ? `${cards.length} official report card${cards.length === 1 ? "" : "s"} ready. Results are published and scores are complete.`
            : `${officialCount} of ${cards.length} cards are official. Draft cards are watermarked. ${cards[0].printGate.blockers.join(" ")}`}
        </div>
      ) : null}

      <div ref={printRef} className="mt-4 grid gap-6">
        {cards.map((card: any) => (
          <ScaledCard key={card.pupil.id}>
            <PrintableCard card={card} settings={settings} />
          </ScaledCard>
        ))}
      </div>
      {!cards.length && !query.isLoading ? (
        <p className="mt-4 rounded-xl bg-[#f7faf7] p-4 text-sm text-[#68776e]">
          Choose {mode === "single" ? "a pupil" : "a class"} and a term to preview the A4 report card here before printing or saving as PDF.
        </p>
      ) : null}
    </section>
  );
}
