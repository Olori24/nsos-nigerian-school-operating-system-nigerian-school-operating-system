// Certificate print rules: pure, tenant-agnostic.
// Callers must scope every pupil, graduation record and branding row to one school first.

export type CertificateGateInput = {
  status?: string | null;
  finalDecision?: string | null;
  certificateReady?: boolean | null;
  feeOutstanding?: number | null;
  clearanceWaiverReason?: string | null;
  recommendation?: string | null;
};

/**
 * Official certificates print only for approved graduates whose certificate
 * has been released by fee clearance or a recorded waiver. Everything else
 * is a clearly watermarked draft or withheld copy, never an official award.
 */
export function certificatePrintGate(input: CertificateGateInput) {
  const approved = input.status === "approved";
  const graduating = input.finalDecision === "graduate";
  const released = input.certificateReady === true;
  const feeOutstanding = Math.max(0, Number(input.feeOutstanding) || 0);
  const blockers: string[] = [];
  if (!approved) blockers.push("Graduation has not been approved by the owner or an admin yet.");
  if (!graduating) {
    blockers.push(input.finalDecision === "repeat"
      ? "This pupil is approved to repeat the final year, so no graduation certificate can print."
      : "No final graduate decision is recorded for this pupil yet.");
  }
  if (graduating && !released) {
    blockers.push(feeOutstanding > 0 && !input.clearanceWaiverReason
      ? "Certificate is withheld for fee clearance. Clear the balance or record a waiver reason first."
      : "Certificate has not been released yet.");
  }
  if (input.recommendation === "blocked") {
    blockers.push("Graduation evidence is blocked. Publish every term and enter missing scores first.");
  }
  const official = approved && graduating && released && input.recommendation !== "blocked";
  return {
    official,
    approved,
    graduating,
    released,
    feeOutstanding,
    blockers: official ? [] : blockers,
    watermark: official ? null : graduating && approved && !released ? "WITHHELD - NOT OFFICIAL" : "DRAFT - NOT OFFICIAL",
    label: official ? "Official certificate" : graduating && approved && !released ? "Withheld certificate" : "Draft certificate",
  };
}

export function certificateClassification(cumulativeAverage: number | null | undefined) {
  if (cumulativeAverage === null || cumulativeAverage === undefined || !Number.isFinite(cumulativeAverage)) {
    return { label: "Completed", honours: null as string | null };
  }
  if (cumulativeAverage >= 80) return { label: "Distinction", honours: "with Distinction" };
  if (cumulativeAverage >= 70) return { label: "Merit", honours: "with Merit" };
  if (cumulativeAverage >= 60) return { label: "Credit", honours: "with Credit" };
  if (cumulativeAverage >= 50) return { label: "Pass", honours: null as string | null };
  return { label: "Completed", honours: null as string | null };
}

export function certificateWording(input: {
  pupilName: string;
  className: string;
  sessionName: string;
  cumulativeAverage?: number | null;
  showClassification?: boolean;
}) {
  const classification = certificateClassification(input.cumulativeAverage);
  const honours = input.showClassification === false ? null : classification.honours;
  return {
    title: "Certificate of Completion",
    presentedTo: "This certificate is proudly presented to",
    body: `for successfully completing ${input.className} in the ${input.sessionName} academic session${honours ? ` ${honours}` : ""}, and for the character, effort and achievement shown along the way.`,
    classification: input.showClassification === false ? null : classification.label,
  };
}

// cyrb53 checksum, same family as report card verification. This is tamper
// evidence against the school record, not a secret signature.
function checksum(text: string, seed = 0) {
  let h1 = 0xdeadbeef ^ seed;
  let h2 = 0x41c6ce57 ^ seed;
  for (let i = 0; i < text.length; i++) {
    const ch = text.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h2 >>> 0).toString(16).padStart(8, "0") + (h1 >>> 0).toString(16).padStart(8, "0");
}

export type CertificateVerificationInput = {
  schoolCode?: string | null;
  schoolName: string;
  pupilName: string;
  admissionNo: string;
  className: string;
  sessionName: string;
  graduationYear?: number | null;
  cumulativeAverage?: number | null;
  certificateReference: string;
  official: boolean;
};

export function certificateVerification(input: CertificateVerificationInput) {
  const canonical = [
    input.schoolCode ?? "", input.schoolName, input.pupilName, input.admissionNo,
    input.className, input.sessionName, input.graduationYear ?? "",
    input.cumulativeAverage ?? "", input.certificateReference,
    input.official ? "official" : "draft",
  ].join("|").trim().toLowerCase();
  const raw = checksum(canonical, 47).toUpperCase();
  const code = `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}-${raw.slice(12, 16)}`;
  const payload = [
    "School OS certificate verification",
    `School: ${input.schoolName}`,
    `Pupil: ${input.pupilName}`,
    `Admission no: ${input.admissionNo}`,
    `Class: ${input.className}`,
    `Session: ${input.sessionName}`,
    input.graduationYear ? `Graduation year: ${input.graduationYear}` : "",
    input.cumulativeAverage !== null && input.cumulativeAverage !== undefined
      ? `Cumulative average: ${input.cumulativeAverage}%` : "",
    `Certificate reference: ${input.certificateReference}`,
    `Status: ${input.official ? "Official approved graduate certificate" : "Draft or withheld, not official"}`,
    `Verification code: ${code}`,
    "Confirm this code and reference against the school record in School OS.",
  ].filter(Boolean).join("\n");
  return { code, payload };
}

export function certificateBatchSummary(rows: { gate: { official: boolean; watermark: string | null } }[]) {
  const official = rows.filter(row => row.gate.official).length;
  const withheld = rows.filter(row => row.gate.watermark?.startsWith("WITHHELD")).length;
  return {
    total: rows.length,
    official,
    withheld,
    draft: rows.length - official - withheld,
    note: !rows.length
      ? "No pupils are enrolled in this final year class for the selected session."
      : official === rows.length
        ? `${official} official certificate${official === 1 ? "" : "s"} ready to print.`
        : `${official} of ${rows.length} certificates are official. Draft and withheld copies are watermarked and must not be presented as awards.`,
  };
}
