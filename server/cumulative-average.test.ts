import { describe, expect, it } from "vitest";
import { cumulativePositions, cumulativeSummary } from "../shared/cumulativeAverageCore";

describe("cumulative average", () => {
  it("averages published earlier terms with the current term in session order", () => {
    const result = cumulativeSummary([
      { termId: 3, termName: "Third Term", startsOn: "2027-04-01", average: 90, publicationStatus: "published", isCurrent: true },
      { termId: 1, termName: "First Term", startsOn: "2026-09-01", average: 70, publicationStatus: "published", isCurrent: false },
      { termId: 2, termName: "Second Term", startsOn: "2027-01-01", average: 80, publicationStatus: "published", isCurrent: false },
    ]);
    expect(result.average).toBe(80);
    expect(result.termsCounted).toBe(3);
    expect(result.breakdown.map(term => term.termName)).toEqual(["First Term", "Second Term", "Third Term"]);
    expect(result.previousTermAverage).toBe(80);
    expect(result.trendPoints).toBe(10);
    expect(result.provisional).toBe(false);
  });

  it("excludes earlier unpublished terms and marks a draft current term provisional", () => {
    const result = cumulativeSummary([
      { termId: 1, termName: "First Term", startsOn: "2026-09-01", average: 60, publicationStatus: "approved", isCurrent: false },
      { termId: 2, termName: "Second Term", startsOn: "2027-01-01", average: 84, publicationStatus: "draft", isCurrent: true },
    ]);
    expect(result.average).toBe(84);
    expect(result.termsCounted).toBe(1);
    expect(result.breakdown[0]).toMatchObject({ counted: false, reason: "not_published" });
    expect(result.provisional).toBe(true);
    expect(result.note).toContain("Provisional");
  });

  it("never counts missing scores or future terms as zero", () => {
    const result = cumulativeSummary([
      { termId: 1, termName: "First Term", startsOn: "2026-09-01", average: null, publicationStatus: "published", isCurrent: false },
      { termId: 2, termName: "Second Term", startsOn: "2027-01-01", average: 75, publicationStatus: "published", isCurrent: true },
      { termId: 3, termName: "Third Term", startsOn: "2027-04-01", average: 100, publicationStatus: "published", isCurrent: false },
    ]);
    expect(result.average).toBe(75);
    expect(result.breakdown.map(term => term.reason)).toEqual(["no_scores", "counted", "future_term"]);
  });

  it("builds subject cumulative averages from counted terms only", () => {
    const result = cumulativeSummary([
      {
        termId: 1, termName: "First Term", startsOn: "2026-09-01", average: 70,
        publicationStatus: "published", isCurrent: false,
        subjects: [
          { subjectId: 1, subject: "Mathematics", total: 60 },
          { subjectId: 2, subject: "English", total: 80 },
        ],
      },
      {
        termId: 2, termName: "Second Term", startsOn: "2027-01-01", average: 85,
        publicationStatus: "published", isCurrent: true,
        subjects: [
          { subjectId: 1, subject: "Mathematics", total: 90 },
          { subjectId: 2, subject: "English", total: null },
        ],
      },
    ]);
    expect(result.subjects).toEqual([
      { subjectId: 2, subject: "English", average: 80, termsCounted: 1, latest: 80 },
      { subjectId: 1, subject: "Mathematics", average: 75, termsCounted: 2, latest: 90 },
    ]);
  });

  it("ranks cumulative positions with ties and ignores missing averages", () => {
    const positions = cumulativePositions([
      { studentId: 1, average: 82 },
      { studentId: 2, average: 90 },
      { studentId: 3, average: 82 },
      { studentId: 4, average: null },
      { studentId: 5, average: 70 },
    ]);
    expect([...positions.entries()]).toEqual([[2, 1], [1, 2], [3, 2], [5, 4]]);
  });
});
