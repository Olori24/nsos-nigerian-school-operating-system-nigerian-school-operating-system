import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./db", () => ({
  getSchoolMembership: vi.fn(),
  createSchool: vi.fn(),
  prepareCopilotSetupAgentStaffInvitation: vi.fn(),
  claimCopilotSetupAgentStaffInvitationForDelivery: vi.fn(),
  markCopilotSetupAgentStaffInvitationSent: vi.fn(),
  releaseCopilotSetupAgentStaffInvitationDelivery: vi.fn(),
  createAcademicSession: vi.fn(),
  createAcademicTerm: vi.fn(),
  createClass: vi.fn(),
  createSubject: vi.fn(),
  assignClassSubject: vi.fn(),
  createTimetableEntry: vi.fn(),
  createStudent: vi.fn(),
  createFeeStructure: vi.fn(),
  createSchoolBankAccount: vi.fn(),
  saveSchoolWebsite: vi.fn(),
  getSchoolByCode: vi.fn(),
  createPublicApplicationWithDocuments: vi.fn(),
  consumeSharedRateLimit: vi.fn(),
  recordSecurityAuditEvent: vi.fn(),
}));
vi.mock("./auth", () => ({
  sendAdmissionLetterEmail: vi.fn(),
  sendGuardianPortalInvitationEmail: vi.fn(),
  sendStaffSetupInvitationEmail: vi.fn(),
}));
vi.mock("./resendLead", () => ({
  sendNsosHighIntentEvent: vi.fn(),
  sendNsosLeadEvent: vi.fn(),
  sendNsosSchoolSetupStartedEvent: vi.fn(),
  sendNsosSchoolActivatedEvent: vi.fn(),
  sendNsosSchoolActivityEvent: vi.fn(),
}));

import * as db from "./db";
import { sendStaffSetupInvitationEmail } from "./auth";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

// Synthetic school #2 journey at the router layer (DB mocked): owner creates
// the tenant, invites staff, builds academics, adds a learner, sets fees and
// publishes the website. No real school data.
const owner = {
  id: 42,
  openId: "synthetic-owner-2",
  name: "Synthetic Owner",
  email: "owner@example.invalid",
  loginMethod: "email" as const,
  role: "user" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};
const caller = () =>
  appRouter.createCaller({
    user: owner,
    req: {} as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  });
const SCHOOL_ID = 202;

describe("synthetic school onboarding journey", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(db.getSchoolMembership).mockImplementation(
      async (_userId: number, schoolId: number) =>
        schoolId === SCHOOL_ID
          ? ({
              id: 1,
              schoolId: SCHOOL_ID,
              userId: owner.id,
              role: "owner",
              status: "active",
              createdAt: new Date(),
              updatedAt: new Date(),
            } as any)
          : undefined
    );
    vi.mocked(db.consumeSharedRateLimit).mockResolvedValue({
      allowed: true,
      retryAfterSeconds: 0,
    } as any);
    vi.mocked(db.recordSecurityAuditEvent).mockResolvedValue(undefined as any);
  });

  it("runs owner signup-to-publish journey for a synthetic school", async () => {
    vi.mocked(db.createSchool).mockResolvedValue({ schoolId: SCHOOL_ID });
    await expect(
      caller().nsos.schools.create({
        name: "Synthetic Second School",
        shortCode: "synth2",
        state: "Lagos",
      })
    ).resolves.toEqual({ schoolId: SCHOOL_ID });
    expect(db.createSchool).toHaveBeenCalledWith(
      expect.objectContaining({ shortCode: "SYNTH2", createdBy: owner.id })
    );

    // Invite staff: prepare (confirmed) then send.
    vi.mocked(db.prepareCopilotSetupAgentStaffInvitation).mockResolvedValue({
      invitationId: 7,
    } as any);
    vi.mocked(
      db.claimCopilotSetupAgentStaffInvitationForDelivery
    ).mockResolvedValue({
      email: "teacher@example.invalid",
      schoolName: "Synthetic Second School",
      role: "teacher",
      jobTitle: "Class Teacher",
    } as any);
    vi.mocked(db.markCopilotSetupAgentStaffInvitationSent).mockResolvedValue({
      invitationId: 7,
      status: "sent",
    } as any);
    await caller().nsos.setupAgent.prepareStaffInvitation({
      schoolId: SCHOOL_ID,
      firstName: "Synthetic",
      lastName: "Teacher",
      email: "teacher@example.invalid",
      employeeNo: "STF-001",
      jobTitle: "Class Teacher",
      role: "teacher",
      confirmed: true,
    });
    await caller().nsos.setupAgent.sendStaffInvitation({
      schoolId: SCHOOL_ID,
      invitationId: 7,
      origin: "https://example.invalid",
      confirmed: true,
    });
    expect(sendStaffSetupInvitationEmail).toHaveBeenCalledWith(
      expect.objectContaining({ email: "teacher@example.invalid" })
    );

    // Academic foundation + timetable basics.
    vi.mocked(db.createAcademicSession).mockResolvedValue({ id: 1 } as any);
    vi.mocked(db.createAcademicTerm).mockResolvedValue({ id: 2 } as any);
    vi.mocked(db.createClass).mockResolvedValue({ id: 3 } as any);
    vi.mocked(db.createSubject).mockResolvedValue({ id: 4 } as any);
    vi.mocked(db.assignClassSubject).mockResolvedValue({ id: 5 } as any);
    vi.mocked(db.createTimetableEntry).mockResolvedValue({ id: 6 } as any);
    await caller().nsos.academics.createSession({
      schoolId: SCHOOL_ID,
      name: "2026/2027",
      startsOn: "2026-09-01",
      endsOn: "2027-07-31",
      isCurrent: true,
    });
    await caller().nsos.academics.createTerm({
      schoolId: SCHOOL_ID,
      sessionId: 1,
      name: "First Term",
      startsOn: "2026-09-01",
      endsOn: "2026-12-15",
      isCurrent: true,
    });
    await caller().nsos.academics.createClass({
      schoolId: SCHOOL_ID,
      name: "Primary 1A",
      sessionId: 1,
    });
    await caller().nsos.academics.createSubject({
      schoolId: SCHOOL_ID,
      code: "ENG",
      name: "English Language",
    });
    await caller().nsos.academics.assignClassSubject({
      schoolId: SCHOOL_ID,
      classId: 3,
      subjectId: 4,
    });
    await caller().nsos.academics.saveTimetable({
      schoolId: SCHOOL_ID,
      classId: 3,
      subjectId: 4,
      dayOfWeek: "monday",
      startsAt: "08:00",
      endsAt: "08:40",
    });

    // Learner + fees + bank account.
    vi.mocked(db.createStudent).mockResolvedValue({ id: 9 } as any);
    await caller().nsos.students.create({
      schoolId: SCHOOL_ID,
      admissionNo: "SYN-001",
      firstName: "Synthetic",
      lastName: "Learner",
      classId: 3,
      sessionId: 1,
      admittedOn: "2026-09-01",
    });
    vi.mocked(db.createFeeStructure).mockResolvedValue({ id: 10 } as any);
    await caller().nsos.finance.createFee({
      schoolId: SCHOOL_ID,
      name: "Tuition",
      amount: 50000,
      termId: 2,
      classId: 3,
    });
    vi.mocked(db.createSchoolBankAccount).mockResolvedValue({ id: 11 } as any);
    await caller().nsos.finance.createBankAccount({
      schoolId: SCHOOL_ID,
      bankName: "Synthetic Bank",
      accountName: "Synthetic Second School",
      accountNumber: "0123456789",
      accountType: "corporate",
      status: "active",
      isPrimary: true,
    });

    // Publish website with admissions explicitly enabled.
    vi.mocked(db.saveSchoolWebsite).mockResolvedValue({
      website: { published: true, admissionsEnabled: true },
    } as any);
    await expect(
      caller().nsos.website.save({
        schoolId: SCHOOL_ID,
        headline: "Synthetic Second School",
        admissionsEnabled: true,
        published: true,
      })
    ).resolves.toMatchObject({ website: { published: true } });
  });

  it("rejects school codes that cannot form a public link", async () => {
    await expect(
      caller().nsos.schools.create({
        name: "Synthetic Second School",
        shortCode: "my school!",
      })
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(db.createSchool).not.toHaveBeenCalled();
  });

  it("keeps public admissions closed when the school has not enabled them", async () => {
    // getSchoolByCode returns undefined for admissions-off / unconfigured
    // tenants, so the public submit path must refuse and create nothing.
    vi.mocked(db.getSchoolByCode).mockResolvedValue(undefined);
    const anonymous = appRouter.createCaller({
      user: null,
      req: {} as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    });
    await expect(
      anonymous.nsos.admissions.publicSubmit({
        shortCode: "SYNTH2",
        firstName: "Synthetic",
        lastName: "Applicant",
        guardianName: "Synthetic Guardian",
        guardianPhone: "08000000000",
      })
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(db.createPublicApplicationWithDocuments).not.toHaveBeenCalled();
  });

  it("denies the owner of school #2 access to another tenant", async () => {
    await expect(
      caller().nsos.students.create({
        schoolId: 999,
        admissionNo: "SYN-002",
        firstName: "Cross",
        lastName: "Tenant",
        classId: 3,
        sessionId: 1,
        admittedOn: "2026-09-01",
      })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(db.createStudent).not.toHaveBeenCalled();
  });
});
