import { useMemo, useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { alumniCsv, filterAlumni } from "../../../shared/alumniCore";

const input = "min-h-11 w-full rounded-lg border border-[#dfe5df] bg-[#fbfcfa] px-3 text-base sm:text-sm";
const label = "grid gap-1.5 text-xs font-semibold text-[#43534c]";

type Draft = {
  email: string; phone: string; city: string; country: string;
  occupation: string; institution: string;
  consentContact: boolean; consentDirectory: boolean; notes: string;
};

const emptyDraft: Draft = {
  email: "", phone: "", city: "", country: "", occupation: "", institution: "",
  consentContact: false, consentDirectory: false, notes: "",
};

function downloadCsv(name: string, csv: string) {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}

export function AlumniRegister({ schoolId, role }: { schoolId: number; role: string }) {
  const canManage = role === "owner" || role === "admin";
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("");
  const [consent, setConsent] = useState<"all" | "consented" | "not_consented" | "missing_contact">("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const utils = trpc.useUtils();
  const overview = trpc.nsos.ops.alumniOverview.useQuery({ schoolId }, { enabled: canManage });
  const save = trpc.nsos.ops.saveAlumniProfile.useMutation({
    onSuccess: async result => {
      toast.success(result.note);
      await utils.nsos.ops.alumniOverview.invalidate();
    },
    onError: error => toast.error(error.message),
  });
  const data = overview.data;
  const rows = useMemo(
    () => filterAlumni((data?.rows ?? []) as any[], {
      search,
      year: year ? Number(year) : null,
      consent,
    }),
    [data, search, year, consent],
  );
  const selected = (data?.rows ?? []).find((row: any) => row.studentId === selectedId) ?? null;

  const openEditor = (row: any) => {
    setSelectedId(row.studentId);
    setDraft({
      email: row.profile.email ?? "",
      phone: row.profile.phone ?? "",
      city: row.profile.city ?? "",
      country: row.profile.country ?? "",
      occupation: row.profile.occupation ?? "",
      institution: row.profile.institution ?? "",
      consentContact: row.profile.consentContact,
      consentDirectory: row.profile.consentDirectory,
      notes: row.profile.notes ?? "",
    });
  };

  return (
    <section className="rounded-2xl border border-[#dfe5df] bg-white p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#17382e]">Alumni register</h2>
          <p className="mt-1 max-w-2xl text-sm text-[#62726a]">
            Approved graduates appear here automatically, grouped by graduation year. Keep contact details
            current, record consent, and build reunion or mentoring lists. Nothing sends automatically.
          </p>
        </div>
        {canManage && data ? (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="min-h-11 rounded-lg border border-[#0f5c4f] px-4 text-sm font-semibold text-[#0f5c4f]"
              onClick={() => downloadCsv("alumni-register.csv", alumniCsv(data.rows as any[]))}
            >
              Download register CSV
            </button>
            <button
              type="button"
              className="min-h-11 rounded-lg bg-[#0f5c4f] px-4 text-sm font-semibold text-white"
              onClick={() => downloadCsv("alumni-outreach-consented.csv", alumniCsv(data.rows as any[], true))}
            >
              Consented outreach CSV
            </button>
          </div>
        ) : null}
      </div>

      {!canManage ? (
        <p className="mt-4 rounded-lg bg-[#f1f4f0] p-4 text-sm text-[#43534c]">
          Alumni contact details are private. Only the school owner and administrators can open the register.
        </p>
      ) : overview.isLoading ? (
        <p className="mt-4 text-sm text-[#62726a]">Loading alumni register...</p>
      ) : overview.isError ? (
        <p className="mt-4 rounded-lg bg-[#fdecea] p-4 text-sm text-[#8c352d]">{overview.error.message}</p>
      ) : data ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {[
              ["Alumni", data.summary.total],
              ["Reachable", data.summary.reachable],
              ["Consent to contact", data.summary.consentContact],
              ["Outreach ready", data.summary.outreachReady],
              ["Missing contact", data.summary.missingContact],
            ].map(([title, value]) => (
              <div key={String(title)} className="rounded-xl bg-[#f4f7f4] p-3">
                <p className="text-2xl font-bold text-[#17382e]">{value}</p>
                <p className="text-xs font-semibold text-[#62726a]">{title}</p>
              </div>
            ))}
          </div>
          {data.summary.cohorts.length ? (
            <div className="mt-3 flex flex-wrap gap-2" aria-label="Graduation year cohorts">
              <button type="button" onClick={() => setYear("")} className={`min-h-9 rounded-full px-3 text-xs font-semibold ${year === "" ? "bg-[#0f5c4f] text-white" : "bg-[#eef1ef] text-[#43534c]"}`}>All years</button>
              {data.summary.cohorts.map(cohort => (
                <button
                  key={cohort.year}
                  type="button"
                  onClick={() => setYear(String(cohort.year))}
                  className={`min-h-9 rounded-full px-3 text-xs font-semibold ${year === String(cohort.year) ? "bg-[#0f5c4f] text-white" : "bg-[#eef1ef] text-[#43534c]"}`}
                >
                  Class of {cohort.year} · {cohort.count}
                </button>
              ))}
            </div>
          ) : null}
          <p className="mt-3 text-xs text-[#62726a]">{data.summary.note}</p>

          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <label className={label}>Search alumni
              <input className={input} value={search} onChange={event => setSearch(event.target.value)} placeholder="Name, admission no, city, occupation" />
            </label>
            <label className={label}>Graduation year
              <select className={input} value={year} onChange={event => setYear(event.target.value)}>
                <option value="">All years</option>
                {data.summary.cohorts.map(cohort => <option key={cohort.year} value={cohort.year}>{cohort.year}</option>)}
              </select>
            </label>
            <label className={label}>Consent and contact
              <select className={input} value={consent} onChange={event => setConsent(event.target.value as typeof consent)}>
                <option value="all">All alumni</option>
                <option value="consented">Outreach ready, consent given</option>
                <option value="not_consented">No consent yet</option>
                <option value="missing_contact">Missing contact details</option>
              </select>
            </label>
          </div>

          {!data.rows.length ? (
            <p className="mt-4 rounded-lg bg-[#fdf3d7] p-4 text-sm text-[#7a5a10]">
              No alumni yet. Approve a graduation batch in the graduation engine above and graduates appear here automatically.
            </p>
          ) : !rows.length ? (
            <p className="mt-4 text-sm text-[#62726a]">No alumni match this search and filter.</p>
          ) : (
            <div className="mt-4 grid gap-3">
              {rows.map((row: any) => (
                <article key={row.studentId} className="rounded-xl border border-[#e3eae4] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-[#17382e]">{row.name}</h3>
                      <p className="text-xs text-[#62726a]">
                        {row.admissionNo}
                        {row.graduationYear ? ` · Class of ${row.graduationYear}` : ""}
                        {row.className ? ` · ${row.className}` : ""}
                        {row.sessionName ? ` · ${row.sessionName}` : ""}
                        {row.classification ? ` · ${row.classification}` : ""}
                      </p>
                      <p className="mt-1 text-xs text-[#62726a]">{row.sourceNote}</p>
                      {row.certificateReference ? <p className="text-xs text-[#62726a]">Certificate: {row.certificateReference}{row.certificateReady === false ? " · withheld for clearance" : ""}</p> : null}
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs font-semibold">
                      <span className={`rounded-full px-2.5 py-1 ${row.completeness.outreachReady ? "bg-[#e7f4ec] text-[#176145]" : "bg-[#eef1ef] text-[#52635a]"}`}>
                        {row.completeness.outreachReady ? "Outreach ready" : row.profile.consentContact ? "Consent, no contact" : "No consent"}
                      </span>
                      <span className="rounded-full bg-[#f1f4f0] px-2.5 py-1 text-[#43534c]">Profile {row.completeness.percent}%</span>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-[#43534c]">
                    {[row.profile.occupation, row.profile.institution, row.profile.city, row.profile.country].filter(Boolean).join(" · ") || "Occupation and location not recorded yet."}
                  </p>
                  <p className="text-xs text-[#62726a]">
                    {row.profile.email || "No email"} · {row.profile.phone || "No phone"}
                    {row.contactSource === "pupil_record_hint" ? " · from pupil record, confirm with the alumnus" : ""}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" onClick={() => openEditor(row)} className="min-h-10 rounded-lg bg-[#123b31] px-3 text-sm font-semibold text-white">
                      {selectedId === row.studentId ? "Editing profile" : "Edit contact profile"}
                    </button>
                    {row.completeness.outreachReady && row.profile.whatsapp ? (
                      <a className="inline-flex min-h-10 items-center rounded-lg border border-[#0f5c4f] px-3 text-sm font-semibold text-[#0f5c4f]" href={`https://wa.me/${row.profile.whatsapp}`} target="_blank" rel="noreferrer">
                        Open WhatsApp manually
                      </a>
                    ) : null}
                    {row.completeness.outreachReady && row.profile.email ? (
                      <a className="inline-flex min-h-10 items-center rounded-lg border border-[#0f5c4f] px-3 text-sm font-semibold text-[#0f5c4f]" href={`mailto:${row.profile.email}`}>
                        Email manually
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          )}

          {selected ? (
            <form
              className="mt-5 rounded-xl bg-[#f4f7f4] p-4"
              onSubmit={event => {
                event.preventDefault();
                save.mutate({ schoolId, studentId: selected.studentId, profile: draft });
              }}
            >
              <h3 className="font-bold text-[#17382e]">Contact profile: {selected.name}</h3>
              <p className="mt-1 text-xs text-[#62726a]">
                Record only details the alumnus gave the school. Consent to contact is required before any
                outreach list or message link. Directory listing is separate and needs contact consent first.
              </p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <label className={label}>Email
                  <input className={input} type="email" value={draft.email} onChange={event => setDraft({ ...draft, email: event.target.value })} placeholder="alumni@example.com" />
                </label>
                <label className={label}>Phone or WhatsApp
                  <input className={input} value={draft.phone} onChange={event => setDraft({ ...draft, phone: event.target.value })} placeholder="+234 801 234 5678" />
                </label>
                <label className={label}>City
                  <input className={input} value={draft.city} onChange={event => setDraft({ ...draft, city: event.target.value })} />
                </label>
                <label className={label}>Country
                  <input className={input} value={draft.country} onChange={event => setDraft({ ...draft, country: event.target.value })} />
                </label>
                <label className={label}>Occupation
                  <input className={input} value={draft.occupation} onChange={event => setDraft({ ...draft, occupation: event.target.value })} placeholder="Student, teacher, engineer" />
                </label>
                <label className={label}>Institution or employer
                  <input className={input} value={draft.institution} onChange={event => setDraft({ ...draft, institution: event.target.value })} />
                </label>
                <label className={`${label} sm:col-span-2`}>Notes
                  <textarea className={`${input} min-h-20 py-2`} value={draft.notes} onChange={event => setDraft({ ...draft, notes: event.target.value })} placeholder="Mentoring interest, reunion committee, preferred contact time" />
                </label>
              </div>
              <div className="mt-3 grid gap-2 text-sm text-[#43534c]">
                <label className="flex min-h-11 items-center gap-2">
                  <input type="checkbox" className="h-5 w-5" checked={draft.consentContact} onChange={event => setDraft({ ...draft, consentContact: event.target.checked, consentDirectory: event.target.checked ? draft.consentDirectory : false })} />
                  Alumnus gave consent for the school to contact them
                </label>
                <label className="flex min-h-11 items-center gap-2">
                  <input type="checkbox" className="h-5 w-5" checked={draft.consentDirectory} disabled={!draft.consentContact} onChange={event => setDraft({ ...draft, consentDirectory: event.target.checked })} />
                  Alumnus agreed to appear in an alumni directory
                </label>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="submit" disabled={save.isPending} className="min-h-11 rounded-lg bg-[#0f5c4f] px-4 text-sm font-semibold text-white disabled:opacity-60">
                  {save.isPending ? "Saving..." : "Save alumni profile"}
                </button>
                <button type="button" onClick={() => setSelectedId(null)} className="min-h-11 rounded-lg border border-[#cbd8ce] px-4 text-sm font-semibold text-[#43534c]">
                  Close editor
                </button>
              </div>
            </form>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
