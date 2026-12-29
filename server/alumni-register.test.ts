import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  alumniCompleteness,
  alumniCsv,
  alumniEligibility,
  alumniSummary,
  filterAlumni,
  normaliseAlumniPhone,
  normaliseAlumniProfile,
  validateAlumniProfile,
} from "../shared/alumniCore";

const row = (overrides: Record<string, unknown> = {}) => ({
  name: "Adaeze Okafor",
  admissionNo: "ADM001",
  graduationYear: 2027,
  className: "SS 3",
  sessionName: "2026/2027",
  classification: "Distinction",
  certificateReference: "GRAD-2026-2027-SS-3-ADM001",
  profile: normaliseAlumniProfile({
    email: "Adaeze@Example.com",
    phone: "0801 234 5678",
    city: "Lagos",
    country: "Nigeria",
    occupation: "Medical student",
    institution: "University of Lagos",
    consentContact: true,
    consentDirectory: true,
  }),
  ...overrides,
});

describe("alumni register", () => {
  it("admits approved graduates and legacy graduated pupils only", () => {
    expect(alumniEligibility({ graduationStatus: "approved", finalDecision: "graduate", studentStatus: "graduated", graduationYear: 2027 }))
      .toMatchObject({ eligible: true, source: "approved_graduation" });
    expect(alumniEligibility({ studentStatus: "alumni", graduationYear: 2019 }))
      .toMatchObject({ eligible: true, source: "legacy_record" });
    expect(alumniEligibility({ graduationStatus: "draft", finalDecision: "graduate", studentStatus: "active" }).eligible).toBe(false);
    expect(alumniEligibility({ graduationStatus: "approved", finalDecision: "repeat", studentStatus: "active" }).eligible).toBe(false);
    expect(alumniEligibility({ graduationStatus: "reversed", finalDecision: "graduate", studentStatus: "active", graduationYear: null }).eligible).toBe(false);
    expect(alumniEligibility({ studentStatus: "graduated", graduationYear: null }).eligible).toBe(false);
  });

  it("normalises Nigerian and international phone numbers", () => {
    expect(normaliseAlumniPhone("0801 234 5678")).toBe("+2348012345678");
    expect(normaliseAlumniPhone("2348012345678")).toBe("+2348012345678");
    expect(normaliseAlumniPhone("+44 7700 900123")).toBe("+447700900123");
    expect(normaliseAlumniPhone("12345")).toBeNull();
    expect(normaliseAlumniPhone("")).toBeNull();
  });

  it("validates email, phone and directory consent", () => {
    expect(validateAlumniProfile({ email: "not-an-email" }).ok).toBe(false);
    expect(validateAlumniProfile({ phone: "0801" }).errors.join(" ")).toContain("valid phone");
    const directory = validateAlumniProfile({ consentDirectory: true, consentContact: false });
    expect(directory.ok).toBe(false);
    expect(directory.errors.join(" ")).toContain("Directory listing needs contact consent");
    expect(validateAlumniProfile({ email: "a@b.co", phone: "08012345678", consentContact: true }).ok).toBe(true);
  });

  it("gates outreach and directory visibility on consent, never on a saved number alone", () => {
    const consented = alumniCompleteness(row().profile);
    expect(consented).toMatchObject({ reachable: true, outreachReady: true, directoryVisible: true, percent: 100 });
    const noConsent = alumniCompleteness(normaliseAlumniProfile({ phone: "08012345678", consentDirectory: true }));
    expect(noConsent.reachable).toBe(true);
    expect(noConsent.outreachReady).toBe(false);
    expect(noConsent.directoryVisible).toBe(false);
    const consentNoContact = alumniCompleteness(normaliseAlumniProfile({ consentContact: true }));
    expect(consentNoContact.outreachReady).toBe(false);
  });

  it("summarises cohorts and consent counts", () => {
    const summary = alumniSummary([
      row(),
      row({ name: "Bello Musa", admissionNo: "ADM002", profile: normaliseAlumniProfile({}) }),
      row({ name: "Chiamaka Eze", admissionNo: "ADM003", graduationYear: 2026, profile: normaliseAlumniProfile({ email: "c@example.com" }) }),
    ]);
    expect(summary.total).toBe(3);
    expect(summary.cohorts).toEqual([{ year: 2027, count: 2 }, { year: 2026, count: 1 }]);
    expect(summary.outreachReady).toBe(1);
    expect(summary.missingContact).toBe(1);
    expect(summary.note).toContain("Nothing sends automatically");
    expect(alumniSummary([]).note).toContain("Approve a graduation batch");
  });

  it("filters by search, year and consent state", () => {
    const rows = [
      row(),
      row({ name: "Bello Musa", admissionNo: "ADM002", graduationYear: 2026, profile: normaliseAlumniProfile({}) }),
    ];
    expect(filterAlumni(rows, { search: "medical" })).toHaveLength(1);
    expect(filterAlumni(rows, { year: 2026 })).toHaveLength(1);
    expect(filterAlumni(rows, { consent: "consented" })).toHaveLength(1);
    expect(filterAlumni(rows, { consent: "missing_contact" })).toHaveLength(1);
    expect(filterAlumni(rows, { consent: "not_consented" })).toHaveLength(1);
  });

  it("exports register CSV and consent-only outreach CSV with escaping", () => {
    const rows = [
      row({ name: 'Adaeze "Ada" Okafor, Jr' }),
      row({ name: "Bello Musa", admissionNo: "ADM002", profile: normaliseAlumniProfile({ phone: "08099999999" }) }),
    ];
    const register = alumniCsv(rows);
    expect(register.split("\n")).toHaveLength(3);
    expect(register).toContain('"Adaeze ""Ada"" Okafor, Jr"');
    expect(register).toContain("+2348012345678");
    const outreach = alumniCsv(rows, true);
    expect(outreach.split("\n")).toHaveLength(2);
    expect(outreach).not.toContain("Bello Musa");
    expect(outreach).not.toContain("+2348099999999");
  });

  it("wires admin-only server routes, tenant scope and Results screen", () => {
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    const component = readFileSync(new URL("../client/src/components/AlumniRegister.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    expect(core).toContain("opsAlumniOverview");
    expect(core).toContain("opsSaveAlumniProfile");
    expect(core).toContain("alumniEligibility");
    expect(core).toContain('eq(studentProfiles.schoolId, schoolId)');
    expect(router).toContain("alumniOverview: schoolAdminProcedure");
    expect(router).toContain("saveAlumniProfile: schoolAdminProcedure");
    expect(router).toContain('"alumni"');
    expect(component).toContain("Alumni register");
    expect(component).toContain("Consented outreach CSV");
    expect(component).toContain("Nothing sends automatically");
    expect(home).toContain("<AlumniRegister");
  });
});
