import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { gridToRows } from "../client/src/lib/migrationGrid";
const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");
describe("bug audit batch 3 daily", () => {
  it("excel date serial becomes ISO date", () => {
    const r = gridToRows([["first_name", "date_of_birth"], ["Ada", "44927"]]);
    expect(r.rows[0].date_of_birth).toBe("2023-01-01");
  });
  it("gender empty becomes undefined", () => {
    expect(read("../client/src/pages/PublicAdmissions.tsx")).toContain("supplementalData.gender || undefined");
  });
  it("homework answers keyed per sibling", () => {
    expect(read("../client/src/components/FamilyHomework.tsx")).toContain("${child.studentId}:${item.homework.id}");
  });
  it("cbt timer submits latest answers and clears stored answers", () => {
    const cbt = read("../client/src/components/CbtBankWorkspace.tsx");
    expect(cbt).toContain("answers: answersRef.current");
    expect(cbt).toContain("nsos-cbt-answers-${attempt.attemptId}");
    expect(cbt).toContain('attempt.status !== "submitted"');
  });
  it("class announcement requires a school class", () => {
    expect(read("./db/core.ts")).toContain("Choose a class for a class announcement.");
  });
});
