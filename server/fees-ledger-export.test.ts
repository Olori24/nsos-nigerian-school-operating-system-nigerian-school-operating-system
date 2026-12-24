import { describe, expect, it } from "vitest";
import { buildFeesLedgerCsv, feesLedgerFileName } from "../client/src/lib/feesLedgerExport";

describe("fees ledger export", () => {
  it("exports only the authorised school rows with totals", () => {
    const csv = buildFeesLedgerCsv(7, [
      { schoolId: 7, studentName: "Adaeze Synthetic", className: "JSS 1", billedKobo: 25000000, paidKobo: 20000000 },
      { schoolId: 8, studentName: "Other School Learner", className: "JSS 2", billedKobo: 99000000, paidKobo: 99000000 },
    ]);
    expect(csv).toContain("Adaeze Synthetic");
    expect(csv).not.toContain("Other School Learner");
    expect(csv).toContain('"TOTAL","","250000.00","200000.00","50000.00"');
  });

  it("neutralises spreadsheet formula injection in names", () => {
    const csv = buildFeesLedgerCsv(7, [
      { schoolId: 7, studentName: "=HYPERLINK(\"https://attacker.example\")", className: "JSS 1", billedKobo: 100, paidKobo: 0 },
    ]);
    expect(csv).toContain("'=HYPERLINK");
  });

  it("requires a valid school and builds a safe file name", () => {
    expect(() => buildFeesLedgerCsv(0, [])).toThrow("valid school");
    expect(feesLedgerFileName("GFA 001", "First Term 2026")).toBe("gfa-001-first-term-2026-fees-ledger.csv");
  });
});
