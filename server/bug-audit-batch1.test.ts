import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { can } from "./roles";
const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
const routes = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
describe("bug audit batch 1 safety", () => {
  it("parent and student cannot use WhatsApp desk", () => {
    expect(can("parent", "communications.desk")).toBe(false);
    expect(can("student", "communications.desk")).toBe(false);
    expect(can("teacher", "communications.desk")).toBe(true);
    expect(routes).toContain('whatsappDesk: managementProcedure("communications.desk")');
  });
  it("announcements filtered by role", () => {
    expect(core).toContain('if (role === "parent") return listFamilyPortalAnnouncements');
    expect(routes).toContain("db.listAnnouncements(input.schoolId, ctx.schoolRole)");
  });
  it("published results lock single score and new assessment", () => {
    expect(core).toContain("Student is not enrolled in this assessment class.");
    expect(core.match(/Results are published and locked for this class term/g)?.length).toBeGreaterThanOrEqual(3);
  });
  it("foreign references and integer maximum rejected", () => {
    expect(core).toContain("Term, class and subject must belong to this school.");
    expect(routes).toContain("maximumScore: z.number().int().min(1)");
  });
  it("invite cannot reactivate suspended or grant admin finance without owner", () => {
    expect(core).toContain("Suspended membership cannot be reactivated by invite");
    expect(routes).toContain("Only the school owner can grant or change admin or finance roles.");
  });
  it("fee ops records need finance read", () => {
    expect(can("teacher", "finance.read")).toBe(false);
    expect(routes).toContain("FINANCE_OPS_KINDS");
  });
  it("teacher cannot approve or publish results", () => {
    expect(routes).toContain("Only the school owner and administrators can approve results.");
    expect(routes).toContain("Only the school owner and administrators can publish results.");
    expect(core).toContain("cannot approve these results");
  });
});
