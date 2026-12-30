import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { safeCsvCell } from "../shared/csvCore";
import { applicationsCsv } from "../shared/admissionsPortalCore";
import { bankScheduleCsv, calculatePayrollLine } from "../shared/payrollCore";
import { alumniCsv, normaliseAlumniProfile } from "../shared/alumniCore";
import { reunionGuestCsv, validateReunionEvent } from "../shared/reunionCore";
import { transcriptCsv } from "../shared/transcriptCore";
import { buildFeesLedgerCsv } from "../client/src/lib/feesLedgerExport";

const payload = '=HYPERLINK("https://example.invalid","Open")';

describe("CSV formula injection guard", () => {
  it("neutralises formula starts, hidden starts and phone plus signs", () => {
    expect(safeCsvCell(payload)).toBe(`"'${payload.replace(/"/g, '""')}"`);
    expect(safeCsvCell("  @SUM(1+1)")).toBe("'  @SUM(1+1)");
    expect(safeCsvCell("\t+cmd")).toBe("'\t+cmd");
    expect(safeCsvCell("-2+3")).toBe("'-2+3");
    expect(safeCsvCell("+2348031234567")).toBe("'+2348031234567");
    expect(safeCsvCell("0123456789")).toBe("'0123456789");
  });

  it("keeps plain numbers numeric and ordinary text readable", () => {
    expect(safeCsvCell(-2500.5)).toBe("-2500.5");
    expect(safeCsvCell(0)).toBe("0");
    expect(safeCsvCell("Ada Okafor")).toBe("Ada Okafor");
    expect(safeCsvCell('Ada "Ada" Okafor, Jr')).toBe('"Ada ""Ada"" Okafor, Jr"');
  });

  it("protects public admissions names and guardian phones", () => {
    const csv = applicationsCsv([{
      id: 1,
      applicationNo: "APP-1",
      firstName: payload,
      lastName: "Synthetic",
      guardianPhone: "08031234567",
      applyingForClassId: 3,
      status: "submitted",
      submittedAt: "2026-12-20T09:00:00.000Z",
    }], new Map([[3, "Primary 4"]]));
    expect(csv).toContain(`"'=HYPERLINK`);
    expect(csv).toContain("'+2348031234567");
    expect(csv).not.toContain(",+2348031234567");
  });

  it("protects payroll bank schedule text and account numbers", () => {
    const line = calculatePayrollLine({
      staffId: 1,
      staffName: "@SUM(1+1)",
      employeeNo: "=1+1",
      jobTitle: "Teacher",
      basicSalary: 1000,
      allowances: 0,
      otherDeductions: 0,
      bankName: "+cmd",
      accountName: " -2+3",
      accountNumber: "0123456789",
    }, { pensionRatePercent: 0, payeMode: "rate", payeRatePercent: 0 });
    const csv = bankScheduleCsv("2026-12", [line]);
    expect(csv).toContain("'=1+1,'@SUM(1+1),'+cmd");
    expect(csv).toContain("' -2+3,'0123456789,1000.00");
  });

  it("protects alumni, reunion, transcript and fees exports", () => {
    const alumni = alumniCsv([{
      name: payload,
      admissionNo: "ADM001",
      graduationYear: 2026,
      className: "SS 3",
      sessionName: "2025/2026",
      profile: normaliseAlumniProfile({ phone: "08012345678", consentContact: true }),
    } as never]);
    expect(alumni).toContain(`"'=HYPERLINK`);
    expect(alumni).toContain("'+2348012345678");

    const event = validateReunionEvent({
      title: payload,
      cohortYear: 2016,
      date: "2026-12-20",
      venue: "School hall",
      city: "Lagos",
      status: "published",
    }).event;
    const reunion = reunionGuestCsv(event, [{
      name: "@SUM(1+1)",
      admissionNo: "ADM001",
      graduationYear: 2016,
      status: "attending",
      guests: 0,
      phone: "+2348012345678",
      note: " -2+3",
    }]);
    expect(reunion).toContain(`"'=HYPERLINK`);
    expect(reunion).toContain("'@SUM(1+1)");
    expect(reunion).toContain("'+2348012345678");

    const transcript = transcriptCsv([{
      reference: "TRN-1",
      name: payload,
      admissionNo: "ADM001",
      graduationYear: 2026,
      kind: "university",
      copies: 1,
      delivery: "courier",
      destinationName: "@SUM(1+1)",
      status: "ready",
      totalFeeNgn: 5000,
    }]);
    expect(transcript).toContain(`"'=HYPERLINK`);
    expect(transcript).toContain("'@SUM(1+1)");

    const fees = buildFeesLedgerCsv(7, [{
      schoolId: 7,
      studentName: "  =HYPERLINK(\"https://example.invalid\")",
      className: "JSS 1",
      billedKobo: 100,
      paidKobo: 0,
    }]);
    expect(fees).toContain("'  =HYPERLINK");
  });

  it("wires every user data CSV download through the shared guard", () => {
    for (const path of [
      "../client/src/components/GraduationWorkspace.tsx",
      "../client/src/components/PromotionWorkspace.tsx",
      "../client/src/components/NextThreeWorkbench.tsx",
      "../client/src/components/OperationalAddons.tsx",
      "../client/src/lib/feesLedgerExport.ts",
      "../client/src/lib/expiredRecommendationCsv.ts",
    ]) {
      expect(readFileSync(new URL(path, import.meta.url), "utf8")).toContain("safeCsvCell");
    }
  });
});
