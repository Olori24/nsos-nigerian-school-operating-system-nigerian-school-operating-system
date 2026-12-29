import { describe, expect, it } from "vitest";
import {
  gradeForPercentage,
  ordinal,
  reportPrintGate,
  reportSubjectRow,
  reportVerification,
  safeHttpsImageUrl,
  safePrintColour,
} from "../shared/reportCardPrintCore";

const scales = [
  { label: "A", minPercentage: 70, maxPercentage: 100, remark: "Excellent" },
  { label: "B", minPercentage: 60, maxPercentage: 69.99, remark: "Very good" },
  { label: "F", minPercentage: 0, maxPercentage: 39.99, remark: "Urgent support" },
];

describe("report card print", () => {
  it("splits CA and exam, grades from the school scale and counts missing scores", () => {
    const row = reportSubjectRow({
      subject: "Mathematics",
      total: 82,
      entries: [
        { title: "CA 1", type: "test", score: 18, maximumScore: 20, weight: 20, percentage: 90 },
        { title: "CA 2", type: "assignment", score: null, maximumScore: 20, weight: 20, percentage: null },
        { title: "Exam", type: "exam", score: 48, maximumScore: 60, weight: 60, percentage: 80 },
      ],
    }, scales, 2);
    expect(row.ca).toBe(90);
    expect(row.exam).toBe(80);
    expect(row.total).toBe(82);
    expect(row.grade).toBe("A");
    expect(row.position).toBe(2);
    expect(row.missing).toBe(1);
  });

  it("does not invent a grade when the school has no scale", () => {
    expect(gradeForPercentage(75, [])).toEqual({ grade: "-", remark: "Very good" });
    expect(gradeForPercentage(null, scales).grade).toBe("-");
  });

  it("only allows an official copy after publication with complete scores", () => {
    expect(reportPrintGate({ publicationStatus: "published", missingCount: 0, subjectCount: 8, average: 71 }).official).toBe(true);
    const draft = reportPrintGate({ publicationStatus: "approved", missingCount: 0, subjectCount: 8, average: 71 });
    expect(draft.official).toBe(false);
    expect(draft.watermark).toContain("DRAFT");
    const missing = reportPrintGate({ publicationStatus: "published", missingCount: 3, subjectCount: 8, average: 71 });
    expect(missing.official).toBe(false);
    expect(missing.blockers.join(" ")).toContain("3 scores are still missing");
  });

  it("builds a stable verification code and changes it when the average changes", () => {
    const base = {
      schoolCode: "NIT", schoolName: "NSOS Institute", pupilName: "Ada Lovelace", admissionNo: "A1",
      className: "JSS 1", termName: "First Term", sessionName: "2026/2027", average: 82, position: 2,
      publicationStatus: "published",
    };
    const first = reportVerification(base);
    expect(first.code).toMatch(/^[0-9A-F]{4}(-[0-9A-F]{4}){3}$/);
    expect(reportVerification(base).code).toBe(first.code);
    expect(reportVerification({ ...base, average: 83 }).code).not.toBe(first.code);
    expect(first.payload).toContain("Verification code:");
    expect(first.payload).toContain("2nd");
  });

  it("formats ordinals and rejects unsafe print assets", () => {
    expect([1, 2, 3, 4, 11, 12, 13, 21].map(ordinal)).toEqual(["1st", "2nd", "3rd", "4th", "11th", "12th", "13th", "21st"]);
    expect(safePrintColour("#123abc")).toBe("#123abc");
    expect(safePrintColour("red; background:url(x)")).toBe("#0f5c4f");
    expect(safeHttpsImageUrl("https://example.com/logo.png")).toBe("https://example.com/logo.png");
    expect(safeHttpsImageUrl("javascript:alert(1)")).toBeNull();
    expect(safeHttpsImageUrl("http://example.com/logo.png")).toBeNull();
  });
});
