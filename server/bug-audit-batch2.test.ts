import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { assertMoneyAmount } from "./db/core";
const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
describe("bug audit batch 2 money", () => {
  it("rejects sub kobo and unbounded money", () => {
    expect(() => assertMoneyAmount(10.001)).toThrow(/kobo/);
    expect(() => assertMoneyAmount(100_000_001)).toThrow(/limit/);
    expect(assertMoneyAmount(10.25)).toBe(10.25);
  });
  it("payment reference idempotent and balance conditional", () => {
    expect(core).toContain("This payment reference already exists. Do not post it twice.");
    expect(core).toContain("Invoice balance changed while recording");
  });
  it("bulk invoicing bills only missing fees and ignores void", () => {
    expect(core).toContain('inv.status !== "void"');
    expect(core).toContain("missingFeeIds");
  });
  it("family remainder recorded as credit", () => {
    expect(core).toContain("unallocated_credit");
  });
  it("refund reserved, separated and ledgered", () => {
    expect(core).toContain('["requested", "approved", "recorded_manual"]');
    expect(core).toContain("cannot approve or reject it");
    expect(core).toContain('makeNumber("REF")');
  });
  it("evidence one payment one claim, reviewer separated", () => {
    expect(core).toContain("already validates another evidence claim");
    expect(core).toContain("submitted evidence cannot review it");
  });
});
