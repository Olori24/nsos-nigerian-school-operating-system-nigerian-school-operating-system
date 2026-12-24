import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("./db", () => ({
  getSchoolMembership: vi.fn(), adminControlOverview: vi.fn(), adminRecordUsage: vi.fn(), adminUserAccess: vi.fn(),
  adminDeletionStep: vi.fn(), adminRefundStep: vi.fn(), adminResolveError: vi.fn(), adminBroadcast: vi.fn(),
  adminSupportConsentStep: vi.fn(), adminOpenSupportView: vi.fn(),
}));
import * as db from "./db";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
const ctx = (): TrpcContext => ({ user: { id: 7, openId: "owner-7", name: "Owner", email: "owner@example.com", loginMethod: "google", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: {} as any, res: {} as any });
const member = (role: string) => ({ id: 1, schoolId: 1, userId: 7, role, status: "active", createdAt: new Date(), updatedAt: new Date() }) as any;

describe("admin control routes tenant and role scope", () => {
  beforeEach(() => { vi.clearAllMocks(); vi.mocked(db.getSchoolMembership).mockResolvedValue(member("owner")); });
  it("owner can open overview and run guarded actions with actor scope", async () => {
    vi.mocked(db.adminControlOverview).mockResolvedValue({ directory: [] } as any);
    vi.mocked(db.adminUserAccess).mockResolvedValue({ status: "suspended" } as any);
    vi.mocked(db.adminRefundStep).mockResolvedValue({ status: "requested" } as any);
    vi.mocked(db.adminBroadcast).mockResolvedValue({ status: "sent" } as any);
    const caller = appRouter.createCaller(ctx());
    await caller.nsos.adminControl.overview({ schoolId: 1 });
    await caller.nsos.adminControl.userAccess({ schoolId: 1, targetUserId: 9, action: "ban", reason: "Policy breach" });
    await caller.nsos.adminControl.refundStep({ schoolId: 1, paymentId: 3, amount: 5000, action: "request", reason: "Duplicate payment" });
    await caller.nsos.adminControl.broadcast({ schoolId: 1, title: "Term update", body: "School resumes Monday", channel: "in_app", audience: "everyone" });
    expect(db.adminUserAccess).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, actorUserId: 7, targetUserId: 9 }));
    expect(db.adminRefundStep).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, actorUserId: 7, paymentId: 3 }));
    expect(db.adminBroadcast).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, actorUserId: 7, channel: "in_app" }));
  });
  it("foreign school IDOR denied before admin handlers", async () => {
    vi.mocked(db.getSchoolMembership).mockResolvedValue(null as any);
    const caller = appRouter.createCaller(ctx());
    await expect(caller.nsos.adminControl.overview({ schoolId: 999 })).rejects.toBeTruthy();
    await expect(caller.nsos.adminControl.userAccess({ schoolId: 999, targetUserId: 9, action: "ban", reason: "Policy breach" })).rejects.toBeTruthy();
    await expect(caller.nsos.adminControl.openSupportView({ schoolId: 999, requestId: "req-1" })).rejects.toBeTruthy();
    expect(db.adminControlOverview).not.toHaveBeenCalled();
    expect(db.adminUserAccess).not.toHaveBeenCalled();
    expect(db.adminOpenSupportView).not.toHaveBeenCalled();
  });
  it("teacher finance parent cannot open admin control, target consent route stays member scoped", async () => {
    const caller = appRouter.createCaller(ctx());
    for (const role of ["teacher", "finance", "parent", "student", "staff"]) {
      vi.mocked(db.getSchoolMembership).mockResolvedValue(member(role));
      await expect(caller.nsos.adminControl.overview({ schoolId: 1 })).rejects.toBeTruthy();
      await expect(caller.nsos.adminControl.refundStep({ schoolId: 1, paymentId: 3, amount: 1, action: "request" })).rejects.toBeTruthy();
    }
    vi.mocked(db.getSchoolMembership).mockResolvedValue(member("teacher"));
    vi.mocked(db.adminSupportConsentStep).mockResolvedValue({ status: "granted" } as any);
    await caller.nsos.adminControl.supportConsentDecision({ schoolId: 1, requestId: "req-1", action: "grant" });
    expect(db.adminSupportConsentStep).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, actorUserId: 7, action: "grant" }));
  });

  it("only owner or admin can record admin usage", async () => {
    const caller = appRouter.createCaller(ctx());
    for (const role of ["teacher", "finance", "staff", "parent", "student"]) {
      vi.mocked(db.getSchoolMembership).mockResolvedValue(member(role));
      await expect(caller.nsos.adminControl.recordUsage({ schoolId: 1, feature: "admin_control" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    }
    expect(db.adminRecordUsage).not.toHaveBeenCalled();
    vi.mocked(db.getSchoolMembership).mockResolvedValue(member("admin"));
    vi.mocked(db.adminRecordUsage).mockResolvedValue({ recordId: "u1", feature: "admin_control" } as any);
    await caller.nsos.adminControl.recordUsage({ schoolId: 1, feature: "admin_control" });
    expect(db.adminRecordUsage).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, actorUserId: 7 }));
  });
});
