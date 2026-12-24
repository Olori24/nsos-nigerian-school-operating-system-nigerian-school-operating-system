import { describe, expect, it } from "vitest";
import { activeWindows, broadcastDelivery, directoryMatches, errorInboxItem, mostUsedFeatures, refundDecision, refundStatusStep, supportViewDecision } from "../shared/adminControlCore";

describe("admin control core", () => {
  const now = new Date("2026-12-24T12:00:00Z");
  it("computes active today week month and dormant from latest login", () => {
    expect(activeWindows(["2026-12-24T10:00:00Z"], now)).toMatchObject({ today: true, week: true, month: true, dormant30: false });
    expect(activeWindows(["2026-12-20T10:00:00Z"], now)).toMatchObject({ today: false, week: true, month: true });
    expect(activeWindows(["2026-11-01T10:00:00Z"], now).dormant30).toBe(true);
    expect(activeWindows([null], now).lastSeenAt).toBeNull();
  });
  it("ranks only privacy safe known features", () => {
    expect(mostUsedFeatures([{ feature: "refunds" }, { feature: "directory" }, { feature: "directory" }, { feature: "secret_query" }])).toEqual([
      { feature: "directory", count: 2, lastUsedAt: null },
      { feature: "refunds", count: 1, lastUsedAt: null },
    ]);
  });
  it("caps refunds at unrefunded payment balance and enforces steps", () => {
    expect(refundDecision({ paymentAmount: 100, alreadyRefunded: 40, requestedAmount: 60 }).allowed).toBe(true);
    expect(refundDecision({ paymentAmount: 100, alreadyRefunded: 40, requestedAmount: 61 }).allowed).toBe(false);
    expect(refundStatusStep("requested", "approve")).toBe("approved");
    expect(refundStatusStep("requested", "record")).toBeNull();
    expect(refundStatusStep("approved", "record")).toBe("recorded_manual");
  });
  it("support view needs unexpired consent and never self impersonation", () => {
    expect(supportViewDecision({ status: "granted", expiresAt: "2026-12-24T12:30:00Z", targetUserId: 2, actorUserId: 1, now }).allowed).toBe(true);
    expect(supportViewDecision({ status: "requested", expiresAt: "2026-12-24T12:30:00Z", targetUserId: 2, actorUserId: 1, now }).allowed).toBe(false);
    expect(supportViewDecision({ status: "granted", expiresAt: "2026-12-24T11:00:00Z", targetUserId: 2, actorUserId: 1, now }).allowed).toBe(false);
    expect(supportViewDecision({ status: "granted", expiresAt: "2026-12-24T12:30:00Z", targetUserId: 1, actorUserId: 1, now }).allowed).toBe(false);
  });
  it("broadcast external channels queue honestly, errors resolve, directory searches", () => {
    expect(broadcastDelivery("in_app").status).toBe("sent");
    expect(broadcastDelivery("whatsapp")).toMatchObject({ status: "queued", providerRequired: true });
    expect(errorInboxItem({ id: "job:1", source: "automation", title: "Failed", resolvedIds: ["job:1"] }).status).toBe("resolved");
    expect(directoryMatches({ name: "Ada Owner", email: "ada@example.com", role: "owner", status: "active" }, "ada@")).toBe(true);
    expect(directoryMatches({ name: "Ada", email: null, role: "teacher", status: "suspended" }, "finance")).toBe(false);
  });
});
