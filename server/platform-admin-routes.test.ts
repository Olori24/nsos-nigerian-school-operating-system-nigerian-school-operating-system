import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./_core/env", () => ({ ENV: { ownerOpenId: "platform-owner", ownerEmail: "bakande11@gmail.com" } }));
vi.mock("./db", () => ({
  platformAdminOverview: vi.fn(), platformRecordUsage: vi.fn(), platformUserAccessAll: vi.fn(), platformBroadcast: vi.fn(),
  adminUserAccess: vi.fn(), adminDeletionStep: vi.fn(), adminRefundStep: vi.fn(), adminResolveError: vi.fn(),
  adminSupportConsentStep: vi.fn(), adminOpenSupportView: vi.fn(),
}));

import * as db from "./db";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const callerFor = (openId: string, role: "admin" | "user" = "user", email = "operator@example.com", loginMethod = "google") => appRouter.createCaller({
  user: { id: 1, openId, name: "Operator", email, loginMethod, role, createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() },
  req: {} as TrpcContext["req"],
  res: {} as TrpcContext["res"],
});

describe("platform owner admin centre routes", () => {
  beforeEach(() => vi.clearAllMocks());

  it("only the configured platform owner can open the all schools centre", async () => {
    vi.mocked(db.platformAdminOverview).mockResolvedValue({ metrics: { schools: 2, users: 5 } } as any);
    await expect(callerFor("school-owner").nsos.platformAdmin.overview()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(callerFor("another-global-admin", "admin").nsos.platformAdmin.overview()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(callerFor("platform-owner").nsos.platformAdmin.overview()).resolves.toMatchObject({ metrics: { schools: 2 } });
    expect(db.platformAdminOverview).toHaveBeenCalledTimes(1);
  });

  it("verified Google owner email opens centre despite random external openId, unverified methods do not", async () => {
    vi.mocked(db.platformAdminOverview).mockResolvedValue({ metrics: { schools: 2, users: 5 } } as any);
    await expect(callerFor("external:google:random", "user", "Bakande11@Gmail.com", "google").nsos.platformAdmin.overview()).resolves.toMatchObject({ metrics: { schools: 2 } });
    await expect(callerFor("external:email:random", "user", "bakande11@gmail.com", "email").nsos.platformAdmin.overview()).resolves.toMatchObject({ metrics: { schools: 2 } });
    await expect(callerFor("legacy-user", "admin", "bakande11@gmail.com", "manus").nsos.platformAdmin.overview()).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(callerFor("external:google:other", "admin", "other@example.com", "google").nsos.platformAdmin.overview()).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("non owner cannot ban, refund, broadcast or open support view through platform routes", async () => {
    const caller = callerFor("school-admin", "admin");
    await expect(caller.nsos.platformAdmin.userAccessAll({ targetUserId: 9, action: "ban", reason: "Policy breach" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.nsos.platformAdmin.refundStep({ schoolId: 1, paymentId: 3, amount: 100, action: "request" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.nsos.platformAdmin.broadcast({ title: "Update", body: "Hello schools", channel: "in_app", audience: "everyone" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(caller.nsos.platformAdmin.openSupportView({ schoolId: 1, requestId: "req-1" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(db.platformUserAccessAll).not.toHaveBeenCalled();
    expect(db.adminRefundStep).not.toHaveBeenCalled();
    expect(db.platformBroadcast).not.toHaveBeenCalled();
    expect(db.adminOpenSupportView).not.toHaveBeenCalled();
  });

  it("platform owner actions keep school scope and actor", async () => {
    vi.mocked(db.platformUserAccessAll).mockResolvedValue({ changedMemberships: 2 } as any);
    vi.mocked(db.adminRefundStep).mockResolvedValue({ status: "requested" } as any);
    vi.mocked(db.platformBroadcast).mockResolvedValue({ schools: 2 } as any);
    vi.mocked(db.adminSupportConsentStep).mockResolvedValue({ status: "requested" } as any);
    const caller = callerFor("platform-owner");
    await caller.nsos.platformAdmin.userAccessAll({ targetUserId: 9, action: "ban", reason: "Policy breach" });
    await caller.nsos.platformAdmin.refundStep({ schoolId: 4, paymentId: 3, amount: 100, action: "request", reason: "Duplicate" });
    await caller.nsos.platformAdmin.broadcast({ title: "Update", body: "Hello schools", channel: "in_app", audience: "staff" });
    await caller.nsos.platformAdmin.supportConsentRequest({ schoolId: 4, targetUserId: 9, reason: "Account help" });
    expect(db.platformUserAccessAll).toHaveBeenCalledWith(expect.objectContaining({ actorUserId: 1, targetUserId: 9 }));
    expect(db.adminRefundStep).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 4, actorUserId: 1, paymentId: 3 }));
    expect(db.platformBroadcast).toHaveBeenCalledWith(expect.objectContaining({ actorUserId: 1, audience: "staff" }));
    expect(db.adminSupportConsentStep).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 4, actorUserId: 1, action: "request" }));
  });
});
