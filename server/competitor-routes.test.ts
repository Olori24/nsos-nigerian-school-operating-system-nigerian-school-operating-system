import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("./db", () => ({
  getSchoolMembership: vi.fn(), bulkRecordAttendance: vi.fn(), bulkEnterScores: vi.fn(), classBroadsheet: vi.fn(),
  bulkCreateInvoices: vi.fn(), recordFamilyPayment: vi.fn(), reconciliationPreview: vi.fn(), proprietorMorning: vi.fn(),
  pickupRegister: vi.fn(), recordPickupRelease: vi.fn(), queueParentMessage: vi.fn(), exportSchoolData: vi.fn(), listSecurityAuditEvents: vi.fn(),
}));
import * as db from "./db";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
const ctx = (): TrpcContext => ({ user: { id: 7, openId: "owner-7", name: "Owner", email: "owner@example.com", loginMethod: "manus", role: "user", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date() }, req: {} as any, res: {} as any });
describe("competitor routes tenant scope", () => {
  beforeEach(() => { vi.clearAllMocks(); vi.mocked(db.getSchoolMembership).mockResolvedValue({ id: 1, schoolId: 1, userId: 7, role: "owner", status: "active", createdAt: new Date(), updatedAt: new Date() } as any); });
  it("bulk attendance and broadsheet pass school scope", async () => {
    vi.mocked(db.bulkRecordAttendance).mockResolvedValue({ success: true, count: 1, absenceQueue: [] } as any);
    vi.mocked(db.classBroadsheet).mockResolvedValue({ rows: [] } as any);
    const caller = appRouter.createCaller(ctx());
    await caller.nsos.attendance.bulkRecord({ schoolId: 1, classId: 2, attendanceDate: "2026-12-24", rows: [{ studentId: 3, status: "late" }] });
    expect(db.bulkRecordAttendance).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, recordedBy: 7 }));
    await caller.nsos.results.broadsheet({ schoolId: 1, termId: 1, classId: 2 });
    expect(db.classBroadsheet).toHaveBeenCalledWith(1, 1, 2);
  });
  it("family payment and morning pass school scope", async () => {
    vi.mocked(db.recordFamilyPayment).mockResolvedValue({ allocations: [], unallocated: 0 } as any);
    vi.mocked(db.proprietorMorning).mockResolvedValue({ decisions: [] } as any);
    const caller = appRouter.createCaller(ctx());
    await caller.nsos.finance.recordFamilyPayment({ schoolId: 1, guardianId: 4, amount: 100, paidOn: "2026-12-24", method: "bank_transfer", reference: "INV-1" });
    expect(db.recordFamilyPayment).toHaveBeenCalledWith(expect.objectContaining({ schoolId: 1, guardianId: 4, recordedBy: 7 }));
    await caller.nsos.trust.morning({ schoolId: 1 });
    expect(db.proprietorMorning).toHaveBeenCalledWith(1);
  });
  it("foreign school membership denied", async () => {
    vi.mocked(db.getSchoolMembership).mockResolvedValue(null as any);
    const caller = appRouter.createCaller(ctx());
    await expect(caller.nsos.trust.morning({ schoolId: 999 })).rejects.toBeTruthy();
    expect(db.proprietorMorning).not.toHaveBeenCalled();
  });
});
