import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("./db", () => ({
  getSchoolMembership: vi.fn(), opsOverview: vi.fn(), opsList: vi.fn(), opsFeeAccount: vi.fn(), opsFeeWebhookSynthetic: vi.fn(),
  opsRecordConsent: vi.fn(), opsQueueMessage: vi.fn(), opsMessageDeliveryCallback: vi.fn(), opsCreateCbtExam: vi.fn(),
  opsStartCbtAttempt: vi.fn(), opsSubmitCbtAttempt: vi.fn(), opsCreateTimetableEntry: vi.fn(), opsPayrollPreview: vi.fn(),
  opsPayrollApprove: vi.fn(), opsTransportRoute: vi.fn(), opsTransportLog: vi.fn(), opsCampus: vi.fn(), opsGroupSummary: vi.fn(),
  opsSetPickupPin: vi.fn(), opsVerifyPickupPin: vi.fn(), opsDeletionRequest: vi.fn(), opsDeletionStep: vi.fn(),
  opsRetentionReport: vi.fn(), opsReportRemarks: vi.fn(), opsSupportTicket: vi.fn(), opsSupportTicketStatus: vi.fn(), opsRestoreDrill: vi.fn(),
}));
import * as db from "./db";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
const ctx = (): TrpcContext => ({ user: { id: 7, openId: "owner-7", name: "Owner", email: "owner@example.com", loginMethod: "manus", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: {} as any, res: {} as any });
const member = (role: string) => ({ id: 1, schoolId: 1, userId: 7, role, status: "active", createdAt: new Date(), updatedAt: new Date() }) as any;

describe("operations plus routes tenant and role scope", () => {
  beforeEach(() => { vi.clearAllMocks(); vi.mocked(db.getSchoolMembership).mockResolvedValue(member("owner")); });
  it("passes school scope and actor to fee, payroll, ticket and drill", async () => {
    vi.mocked(db.opsFeeAccount).mockResolvedValue({ reference: "NSOS-1-2" } as any);
    vi.mocked(db.opsPayrollPreview).mockResolvedValue({ net: 1 } as any);
    vi.mocked(db.opsSupportTicket).mockResolvedValue({ ticketId: "t1" } as any);
    vi.mocked(db.opsRestoreDrill).mockResolvedValue({ checksumOk: true } as any);
    const caller = appRouter.createCaller(ctx());
    await caller.nsos.ops.feeAccount({ schoolId: 1, studentId: 2 });
    expect(db.opsFeeAccount).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, studentId: 2, actorUserId: 7 }));
    await caller.nsos.ops.payrollPreview({ schoolId: 1, staffId: 3, periodLabel: "2026-12", grossMonthly: 100000 });
    expect(db.opsPayrollPreview).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, actorUserId: 7 }));
    await caller.nsos.ops.supportTicket({ schoolId: 1, title: "Help", body: "Need help please", priority: "high" });
    expect(db.opsSupportTicket).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, priority: "high" }));
    await caller.nsos.ops.restoreDrill({ schoolId: 1, rows: [{ id: 1 }] });
    expect(db.opsRestoreDrill).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, actorUserId: 7 }));
  });
  it("foreign school IDOR denied before any ops handler", async () => {
    vi.mocked(db.getSchoolMembership).mockResolvedValue(null as any);
    const caller = appRouter.createCaller(ctx());
    await expect(caller.nsos.ops.overview({ schoolId: 999 })).rejects.toBeTruthy();
    await expect(caller.nsos.ops.feeAccount({ schoolId: 999, studentId: 1 })).rejects.toBeTruthy();
    await expect(caller.nsos.ops.verifyPickupPin({ schoolId: 999, studentId: 1, personName: "Aunty", pin: "1234" })).rejects.toBeTruthy();
    expect(db.opsOverview).not.toHaveBeenCalled();
    expect(db.opsFeeAccount).not.toHaveBeenCalled();
    expect(db.opsVerifyPickupPin).not.toHaveBeenCalled();
  });
  it("parent role cannot run finance or payroll, teacher cannot approve payroll", async () => {
    vi.mocked(db.getSchoolMembership).mockResolvedValue(member("parent"));
    const caller = appRouter.createCaller(ctx());
    await expect(caller.nsos.ops.feeAccount({ schoolId: 1, studentId: 2 })).rejects.toBeTruthy();
    await expect(caller.nsos.ops.payrollPreview({ schoolId: 1, staffId: 1, periodLabel: "2026-12", grossMonthly: 1 })).rejects.toBeTruthy();
    vi.mocked(db.getSchoolMembership).mockResolvedValue(member("teacher"));
    await expect(caller.nsos.ops.payrollApprove({ schoolId: 1, recordId: "1:2026-12" })).rejects.toBeTruthy();
    expect(db.opsPayrollApprove).not.toHaveBeenCalled();
  });
  it("list strips PIN hashes and CBT answer keys", async () => {
    vi.mocked(db.opsList).mockResolvedValue([{ kind: "pickup_pin", recordId: "1:a", payload: { pinHash: "secret-hash", salt: "s", personName: "A" }, updatedAt: "", actorUserId: 7 }, { kind: "cbt_exam", recordId: "e1", payload: { questions: [{ id: "q1", prompt: "?", options: ["a", "b"], correctIndex: 1 }] }, updatedAt: "", actorUserId: 7 }] as any);
    const caller = appRouter.createCaller(ctx());
    const rows = await caller.nsos.ops.list({ schoolId: 1 });
    expect(rows[0].payload).not.toHaveProperty("pinHash");
    expect(rows[0].payload).not.toHaveProperty("salt");
    expect(rows[1].payload.questions[0]).not.toHaveProperty("correctIndex");
  });

  it("admin record side door closed for teacher finance staff, open for owner", async () => {
    const rows = [
      { kind: "refund", recordId: "r1", payload: { amount: 5000, status: "requested" }, updatedAt: "", actorUserId: 7 },
      { kind: "support_ticket", recordId: "t1", payload: { title: "Help", status: "open" }, updatedAt: "", actorUserId: 7 },
    ] as any;
    vi.mocked(db.opsList).mockResolvedValue(rows);
    vi.mocked(db.opsOverview).mockResolvedValue({ byKind: { refund: 1, support_ticket: 1, broadcast: 1 }, records: [{ kind: "refund", recordId: "r1", status: "requested", updatedAt: "", summary: "" }, { kind: "support_ticket", recordId: "t1", status: "open", updatedAt: "", summary: "Help" }], gates: {} } as any);
    const caller = appRouter.createCaller(ctx());
    for (const role of ["teacher", "finance", "staff"]) {
      vi.mocked(db.getSchoolMembership).mockResolvedValue(member(role));
      const listed = await caller.nsos.ops.list({ schoolId: 1 });
      expect(listed.map(r => r.kind)).toEqual(["support_ticket"]);
      await expect(caller.nsos.ops.list({ schoolId: 1, kind: "refund" })).rejects.toMatchObject({ code: "FORBIDDEN" });
      const overview = await caller.nsos.ops.overview({ schoolId: 1 });
      expect(overview.byKind).toEqual({ support_ticket: 1 });
      expect(overview.records.map(r => r.kind)).toEqual(["support_ticket"]);
    }
    vi.mocked(db.getSchoolMembership).mockResolvedValue(member("owner"));
    expect((await caller.nsos.ops.list({ schoolId: 1 })).map(r => r.kind)).toEqual(["refund", "support_ticket"]);
    expect((await caller.nsos.ops.overview({ schoolId: 1 })).byKind).toEqual({ refund: 1, support_ticket: 1, broadcast: 1 });
  });
});
