import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  certificateBatchSummary,
  certificateClassification,
  certificatePrintGate,
  certificateVerification,
  certificateWording,
} from "../shared/certificatePrintCore";

describe("certificate print", () => {
  it("prints official only for approved graduates released by clearance", () => {
    const gate = certificatePrintGate({
      status: "approved", finalDecision: "graduate", certificateReady: true,
      feeOutstanding: 0, recommendation: "graduate",
    });
    expect(gate.official).toBe(true);
    expect(gate.watermark).toBeNull();
    expect(gate.blockers).toEqual([]);
  });

  it("withholds approved graduates with fee outstanding and no waiver", () => {
    const gate = certificatePrintGate({
      status: "approved", finalDecision: "graduate", certificateReady: false,
      feeOutstanding: 45000, recommendation: "graduate",
    });
    expect(gate.official).toBe(false);
    expect(gate.watermark).toBe("WITHHELD - NOT OFFICIAL");
    expect(gate.blockers.join(" ")).toContain("withheld for fee clearance");
  });

  it("drafts unapproved, repeat and blocked pupils with named blockers", () => {
    const draft = certificatePrintGate({ status: "draft", finalDecision: "graduate", certificateReady: true });
    expect(draft.watermark).toBe("DRAFT - NOT OFFICIAL");
    expect(draft.blockers.join(" ")).toContain("not been approved");
    const repeat = certificatePrintGate({ status: "approved", finalDecision: "repeat", certificateReady: false });
    expect(repeat.official).toBe(false);
    expect(repeat.blockers.join(" ")).toContain("repeat the final year");
    const blocked = certificatePrintGate({
      status: "approved", finalDecision: "graduate", certificateReady: true, recommendation: "blocked",
    });
    expect(blocked.official).toBe(false);
    expect(blocked.blockers.join(" ")).toContain("Publish every term");
  });

  it("classifies cumulative average and words the award honestly", () => {
    expect(certificateClassification(84).label).toBe("Distinction");
    expect(certificateClassification(72).label).toBe("Merit");
    expect(certificateClassification(63).label).toBe("Credit");
    expect(certificateClassification(54).label).toBe("Pass");
    expect(certificateClassification(null).label).toBe("Completed");
    const wording = certificateWording({
      pupilName: "Adaeze Okafor", className: "SS 3", sessionName: "2026/2027", cumulativeAverage: 84,
    });
    expect(wording.title).toBe("Certificate of Completion");
    expect(wording.body).toContain("SS 3");
    expect(wording.body).toContain("with Distinction");
    const hidden = certificateWording({
      pupilName: "Adaeze Okafor", className: "SS 3", sessionName: "2026/2027",
      cumulativeAverage: 84, showClassification: false,
    });
    expect(hidden.body).not.toContain("Distinction");
    expect(hidden.classification).toBeNull();
  });

  it("verification code is stable, reference bound and status aware", () => {
    const input = {
      schoolCode: "NIT", schoolName: "NSOS Institute of Technology",
      pupilName: "Adaeze Okafor", admissionNo: "ADM001", className: "SS 3",
      sessionName: "2026/2027", graduationYear: 2027, cumulativeAverage: 84,
      certificateReference: "GRAD-2026-2027-SS-3-ADM001", official: true,
    };
    const first = certificateVerification(input);
    expect(first.code).toMatch(/^[0-9A-F]{4}(-[0-9A-F]{4}){3}$/);
    expect(certificateVerification(input).code).toBe(first.code);
    expect(first.payload).toContain("GRAD-2026-2027-SS-3-ADM001");
    expect(first.payload).toContain("Official approved graduate certificate");
    expect(certificateVerification({ ...input, official: false }).code).not.toBe(first.code);
    expect(certificateVerification({ ...input, admissionNo: "ADM002" }).code).not.toBe(first.code);
  });

  it("batch summary counts official, withheld and draft copies", () => {
    const summary = certificateBatchSummary([
      { gate: certificatePrintGate({ status: "approved", finalDecision: "graduate", certificateReady: true }) },
      { gate: certificatePrintGate({ status: "approved", finalDecision: "graduate", certificateReady: false, feeOutstanding: 1000 }) },
      { gate: certificatePrintGate({ status: "draft", finalDecision: null, certificateReady: false }) },
    ]);
    expect(summary).toMatchObject({ total: 3, official: 1, withheld: 1, draft: 1 });
    expect(summary.note).toContain("must not be presented as awards");
  });

  it("wires server query, landscape print component and Results screen", () => {
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    const component = readFileSync(new URL("../client/src/components/CertificatePrint.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    expect(core).toContain("opsCertificatePrint");
    expect(core).toContain("certificatePrintGate");
    expect(router).toContain("certificatePrint:");
    expect(component).toContain("Certificate print");
    expect(component).toContain("A4 landscape");
    expect(component).toContain("Official certificates only");
    expect(home).toContain("<CertificatePrint");
  });
});
