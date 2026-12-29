import { describe, expect, it } from "vitest";
import { normaliseStudentMigrationRows } from "./db";

describe("student migration row validation", () => {
  it("flags duplicate admission numbers and leaves valid rows reviewable without writing records", () => {
    const rows = normaliseStudentMigrationRows([{ sourceRow: 2, admissionNo: "GFA-001", firstName: "Ada", lastName: "Okafor" }, { sourceRow: 3, admissionNo: "gfa-001", firstName: "Musa", lastName: "Bello" }]);
    expect(rows[0].errors).toEqual([]);
    expect(rows[1].admissionNo).toBe("GFA-001");
    expect(rows[1].errors).toContain("Admission number duplicates row 2.");
  });

  it("flags malformed dates, unapproved gender values, and incomplete guardian data before import", () => {
    const [row] = normaliseStudentMigrationRows([{ sourceRow: 2, admissionNo: "GFA-002", firstName: "Zainab", lastName: "Ali", dateOfBirth: "02/12/2017", gender: "unknown", guardianFirstName: "Khadija", guardianEmail: "not-an-email" }]);
    expect(row.errors).toEqual(expect.arrayContaining(["Date of birth must use YYYY-MM-DD.", "Gender must be female, male, other, or prefer_not_to_say.", "Guardian email is not valid.", "A guardian requires first name, last name, and relationship."]));
  });

  it("accepts class name and opening fee balance, and flags a bad balance before import", () => {
    const rows = normaliseStudentMigrationRows([
      { sourceRow: 2, admissionNo: "GFA-003", firstName: "Ada", lastName: "Okafor", className: "Primary 4A", openingFeeBalance: "₦25,000" },
      { sourceRow: 3, admissionNo: "GFA-004", firstName: "Musa", lastName: "Bello", openingFeeBalance: -5 },
      { sourceRow: 4, admissionNo: "GFA-005", firstName: "Zainab", lastName: "Ali", openingFeeBalance: "not money" },
    ]);
    expect(rows[0].errors).toEqual([]);
    expect(rows[0].className).toBe("Primary 4A");
    expect(rows[0].openingFeeBalance).toBe(25000);
    expect(rows[1].errors).toContain("Opening fee balance must be a number from 0 to 10000000.");
    expect(rows[2].errors).toContain("Opening fee balance must be a number from 0 to 10000000.");
  });
});
