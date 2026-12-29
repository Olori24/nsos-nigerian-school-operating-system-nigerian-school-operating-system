// Alumni register rules: pure, tenant-agnostic.
// Callers must scope every pupil, graduation record and profile to one school
// first. Only approved graduates (or legacy pupils already marked graduated
// with a graduation year) belong in the register. Contact details are never
// used for outreach without recorded consent, and nothing sends automatically.

export type AlumniProfileInput = {
  email?: string | null;
  phone?: string | null;
  city?: string | null;
  country?: string | null;
  occupation?: string | null;
  institution?: string | null;
  consentContact?: boolean | null;
  consentDirectory?: boolean | null;
  notes?: string | null;
};

export type AlumniProfile = {
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  city: string | null;
  country: string | null;
  occupation: string | null;
  institution: string | null;
  consentContact: boolean;
  consentDirectory: boolean;
  notes: string | null;
};

const clean = (value: unknown, max: number) => {
  const text = String(value ?? "").trim().replace(/\s+/g, " ").slice(0, max);
  return text || null;
};

export function normaliseAlumniEmail(value: unknown) {
  const email = clean(value, 320)?.toLowerCase() ?? null;
  if (!email) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? email : null;
}

/** Nigerian numbers become +234 form; other international numbers keep +code. */
export function normaliseAlumniPhone(value: unknown) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (raw.startsWith("+")) {
    return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : null;
  }
  if (digits.startsWith("234") && digits.length === 13) return `+${digits}`;
  if (digits.startsWith("0") && digits.length === 11) return `+234${digits.slice(1)}`;
  if (digits.length === 10 && /^[789]/.test(digits)) return `+234${digits}`;
  return null;
}

export function normaliseAlumniProfile(input: AlumniProfileInput): AlumniProfile {
  const phone = normaliseAlumniPhone(input.phone);
  return {
    email: normaliseAlumniEmail(input.email),
    phone,
    whatsapp: phone ? phone.replace(/\D/g, "") : null,
    city: clean(input.city, 120),
    country: clean(input.country, 120),
    occupation: clean(input.occupation, 160),
    institution: clean(input.institution, 200),
    consentContact: input.consentContact === true,
    consentDirectory: input.consentDirectory === true,
    notes: clean(input.notes, 1000),
  };
}

export function validateAlumniProfile(input: AlumniProfileInput) {
  const errors: string[] = [];
  if (input.email && !normaliseAlumniEmail(input.email)) errors.push("Enter a valid alumni email address, or leave it blank.");
  if (input.phone && !normaliseAlumniPhone(input.phone)) errors.push("Enter a valid phone number with country code, for example +234 801 234 5678, or leave it blank.");
  if (input.consentDirectory === true && input.consentContact !== true) {
    errors.push("Directory listing needs contact consent first. Tick consent to contact, or untick directory listing.");
  }
  return { ok: errors.length === 0, errors, profile: normaliseAlumniProfile(input) };
}

/**
 * Register membership gate. An approved graduation record with a graduate
 * decision qualifies. A legacy pupil already marked graduated or alumni with
 * a graduation year also qualifies. Draft, reversed, repeat and active
 * pupils never appear, even if a contact profile was saved earlier.
 */
export function alumniEligibility(input: {
  studentStatus?: string | null;
  graduationYear?: number | null;
  graduationStatus?: string | null;
  finalDecision?: string | null;
}) {
  const approvedGraduate = input.graduationStatus === "approved" && input.finalDecision === "graduate";
  const legacyGraduate = (input.studentStatus === "graduated" || input.studentStatus === "alumni")
    && Number(input.graduationYear) >= 1950 && Number(input.graduationYear) <= 2100;
  return {
    eligible: approvedGraduate || legacyGraduate,
    source: approvedGraduate ? "approved_graduation" as const : legacyGraduate ? "legacy_record" as const : null,
    note: approvedGraduate
      ? "Approved graduate from the graduation engine."
      : legacyGraduate
        ? "Legacy graduated record. No approved graduation batch is linked yet."
        : "Not an approved graduate, so this pupil stays out of the alumni register.",
  };
}

export type AlumniRowLike = {
  name: string;
  admissionNo: string;
  graduationYear: number | null;
  className?: string | null;
  sessionName?: string | null;
  profile: AlumniProfile;
};

export function alumniCompleteness(profile: AlumniProfile) {
  const fields = [profile.email, profile.phone, profile.city, profile.country, profile.occupation, profile.institution];
  const filled = fields.filter(Boolean).length;
  return {
    filled,
    total: fields.length,
    percent: Math.round((filled / fields.length) * 100),
    reachable: Boolean(profile.email || profile.phone),
    // Outreach is consent gated: a saved number alone is never permission.
    outreachReady: profile.consentContact && Boolean(profile.email || profile.phone),
    directoryVisible: profile.consentContact && profile.consentDirectory,
  };
}

export function alumniSummary(rows: AlumniRowLike[]) {
  const cohorts = new Map<number, number>();
  for (const row of rows) {
    if (row.graduationYear) cohorts.set(row.graduationYear, (cohorts.get(row.graduationYear) ?? 0) + 1);
  }
  const completeness = rows.map(row => alumniCompleteness(row.profile));
  return {
    total: rows.length,
    cohorts: Array.from(cohorts.entries()).sort((a, b) => b[0] - a[0]).map(([year, count]) => ({ year, count })),
    reachable: completeness.filter(item => item.reachable).length,
    consentContact: rows.filter(row => row.profile.consentContact).length,
    outreachReady: completeness.filter(item => item.outreachReady).length,
    directoryVisible: completeness.filter(item => item.directoryVisible).length,
    missingContact: completeness.filter(item => !item.reachable).length,
    note: !rows.length
      ? "No alumni yet. Approve a graduation batch in the graduation engine and graduates appear here automatically."
      : "Contact details stay private to owner and admin. Outreach lists include only alumni who gave consent. Nothing sends automatically.",
  };
}

export function filterAlumni<T extends AlumniRowLike>(rows: T[], input: {
  search?: string;
  year?: number | null;
  consent?: "all" | "consented" | "not_consented" | "missing_contact";
}) {
  const needle = String(input.search ?? "").trim().toLowerCase();
  return rows.filter(row => {
    if (input.year && row.graduationYear !== input.year) return false;
    const state = alumniCompleteness(row.profile);
    if (input.consent === "consented" && !state.outreachReady) return false;
    if (input.consent === "not_consented" && row.profile.consentContact) return false;
    if (input.consent === "missing_contact" && state.reachable) return false;
    if (!needle) return true;
    return [row.name, row.admissionNo, row.className ?? "", row.sessionName ?? "",
      row.profile.city ?? "", row.profile.country ?? "", row.profile.occupation ?? "",
      row.profile.institution ?? "", row.profile.email ?? "", row.profile.phone ?? ""]
      .join(" ").toLowerCase().includes(needle);
  });
}

const csvCell = (value: unknown) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

/** CSV for the register. Outreach export must pass outreachOnly so consent is honoured. */
export function alumniCsv(rows: (AlumniRowLike & { certificateReference?: string | null; classification?: string | null })[], outreachOnly = false) {
  const selected = outreachOnly ? rows.filter(row => alumniCompleteness(row.profile).outreachReady) : rows;
  const header = ["Name", "Admission no", "Graduation year", "Final class", "Session", "Classification", "Certificate reference", "Email", "Phone", "City", "Country", "Occupation", "Institution or employer", "Consent to contact", "Directory listing"];
  const lines = selected.map(row => [
    row.name, row.admissionNo, row.graduationYear ?? "", row.className ?? "", row.sessionName ?? "",
    row.classification ?? "", row.certificateReference ?? "", row.profile.email ?? "", row.profile.phone ?? "",
    row.profile.city ?? "", row.profile.country ?? "", row.profile.occupation ?? "", row.profile.institution ?? "",
    row.profile.consentContact ? "Yes" : "No", row.profile.consentDirectory ? "Yes" : "No",
  ].map(csvCell).join(","));
  return [header.join(","), ...lines].join("\n");
}
