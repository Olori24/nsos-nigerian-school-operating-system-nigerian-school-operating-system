import { beforeEach, describe, expect, it, vi } from "vitest";

// Authenticated owner/teacher/parent journeys against the real tRPC router
// with only the database layer mocked, mirroring auth.sessions.test.ts and
// nsos.tenant-attack-regression.test.ts. Deterministic: no network, no DB.
const journeyDb = vi.hoisted(() => ({
  listUserSchools: vi.fn(),
  getSchoolMembership: vi.fn(),
  getDashboardSummary: vi.fn(),
  listAcademicData: vi.fn(),
  getGuardianPortal: vi.fn(),
  getFamilyCashAssuranceData: vi.fn(),
}));

vi.mock("./db", () => journeyDb);

import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

const SCHOOL_ID = 1;
const OTHER_SCHOOL_ID = 2;

type JourneyRole = "owner" | "teacher" | "parent";

const people: Record<
  JourneyRole,
  { id: number; name: string; email: string; loginMethod: string }
> = {
  owner: {
    id: 101,
    name: "School Owner",
    email: "owner@school-a.example.ng",
    loginMethod: "google",
  },
  teacher: {
    id: 102,
    name: "Class Teacher",
    email: "teacher@school-a.example.ng",
    loginMethod: "email",
  },
  parent: {
    id: 103,
    name: "Linked Parent",
    email: "parent@school-a.example.ng",
    loginMethod: "email",
  },
};

function context(role: JourneyRole): TrpcContext {
  const person = people[role];
  return {
    user: {
      id: person.id,
      openId: `external:${person.loginMethod}:${person.id}`,
      name: person.name,
      email: person.email,
      loginMethod: person.loginMethod,
      role: "user",
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
      updatedAt: new Date("2026-01-01T00:00:00.000Z"),
      lastSignedIn: new Date("2026-01-01T00:00:00.000Z"),
      sessionId: `session-${role}`,
    },
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

const callerFor = (role: JourneyRole) => appRouter.createCaller(context(role));

describe("authenticated owner/teacher/parent journeys", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    journeyDb.listUserSchools.mockImplementation(async (userId: number) => {
      const role = (Object.keys(people) as JourneyRole[]).find(
        key => people[key].id === userId
      );
      return role
        ? [
            {
              id: SCHOOL_ID,
              name: "School A",
              shortCode: "SCHOOLA",
              state: "Lagos",
              operatingType: "school",
              role,
            },
          ]
        : [];
    });
    journeyDb.getSchoolMembership.mockImplementation(
      async (userId: number, schoolId: number) => {
        if (schoolId !== SCHOOL_ID) return undefined;
        const role = (Object.keys(people) as JourneyRole[]).find(
          key => people[key].id === userId
        );
        return role
          ? {
              id: userId,
              schoolId: SCHOOL_ID,
              userId,
              role,
              status: "active",
              createdAt: new Date(),
              updatedAt: new Date(),
            }
          : undefined;
      }
    );
    journeyDb.getDashboardSummary.mockResolvedValue({
      schoolId: SCHOOL_ID,
      studentCount: 120,
    });
    journeyDb.listAcademicData.mockResolvedValue({
      schoolId: SCHOOL_ID,
      terms: [],
    });
    journeyDb.getGuardianPortal.mockImplementation(
      async (schoolId: number, userId: number) => ({
        schoolId,
        userId,
        children: [],
      })
    );
    journeyDb.getFamilyCashAssuranceData.mockImplementation(
      async (input: { schoolId: number; userId: number; role: string }) => ({
        ...input,
        pledges: [],
      })
    );
  });

  it.each(["owner", "teacher", "parent"] as const)(
    "resolves %s identity and lists only their own school membership",
    async role => {
      const caller = callerFor(role);
      const me = await caller.auth.me();
      expect(me?.id).toBe(people[role].id);
      expect(me?.email).toBe(people[role].email);
      expect(me).not.toHaveProperty("sessionId");

      const schools = await caller.nsos.schools.list();
      expect(schools).toEqual([
        expect.objectContaining({ id: SCHOOL_ID, role }),
      ]);
      expect(journeyDb.listUserSchools).toHaveBeenCalledWith(people[role].id);
    }
  );

  it("lets the owner reach management and academic data for their school", async () => {
    const caller = callerFor("owner");
    await expect(
      caller.nsos.dashboard.summary({ schoolId: SCHOOL_ID })
    ).resolves.toMatchObject({ schoolId: SCHOOL_ID });
    await expect(
      caller.nsos.academics.list({ schoolId: SCHOOL_ID })
    ).resolves.toMatchObject({ schoolId: SCHOOL_ID });
  });

  it("lets the teacher read academics but not the family portal", async () => {
    const caller = callerFor("teacher");
    await expect(
      caller.nsos.academics.list({ schoolId: SCHOOL_ID })
    ).resolves.toMatchObject({ schoolId: SCHOOL_ID });
    await expect(
      caller.nsos.portal.guardian({ schoolId: SCHOOL_ID })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(journeyDb.getGuardianPortal).not.toHaveBeenCalled();
  });

  it("lets the parent use the family portal but not staff academics or dashboard", async () => {
    const caller = callerFor("parent");
    await expect(
      caller.nsos.portal.guardian({ schoolId: SCHOOL_ID })
    ).resolves.toMatchObject({
      schoolId: SCHOOL_ID,
      userId: people.parent.id,
    });
    await expect(
      caller.nsos.portal.cashAssurance({ schoolId: SCHOOL_ID })
    ).resolves.toMatchObject({
      schoolId: SCHOOL_ID,
      userId: people.parent.id,
      role: "parent",
    });
    await expect(
      caller.nsos.academics.list({ schoolId: SCHOOL_ID })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      caller.nsos.dashboard.summary({ schoolId: SCHOOL_ID })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(journeyDb.listAcademicData).not.toHaveBeenCalled();
    expect(journeyDb.getDashboardSummary).not.toHaveBeenCalled();
  });

  it.each(["owner", "teacher", "parent"] as const)(
    "isolates %s from another tenant's school workspace",
    async role => {
      const caller = callerFor(role);
      await expect(
        caller.nsos.dashboard.summary({ schoolId: OTHER_SCHOOL_ID })
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
      await expect(
        caller.nsos.academics.list({ schoolId: OTHER_SCHOOL_ID })
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
      await expect(
        caller.nsos.portal.guardian({ schoolId: OTHER_SCHOOL_ID })
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
      await expect(
        caller.nsos.portal.cashAssurance({ schoolId: OTHER_SCHOOL_ID })
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
      // No tenant data function may run for the other school.
      expect(journeyDb.getDashboardSummary).not.toHaveBeenCalledWith(
        OTHER_SCHOOL_ID
      );
      expect(journeyDb.listAcademicData).not.toHaveBeenCalledWith(
        OTHER_SCHOOL_ID
      );
      expect(journeyDb.getGuardianPortal).not.toHaveBeenCalledWith(
        OTHER_SCHOOL_ID,
        expect.anything()
      );
      expect(journeyDb.getFamilyCashAssuranceData).not.toHaveBeenCalledWith(
        expect.objectContaining({ schoolId: OTHER_SCHOOL_ID })
      );
    }
  );

  it("rejects protected journeys when there is no authenticated session", async () => {
    const caller = appRouter.createCaller({
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: {} as TrpcContext["res"],
    });
    await expect(caller.auth.me()).resolves.toBeNull();
    await expect(caller.nsos.schools.list()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
    await expect(
      caller.nsos.dashboard.summary({ schoolId: SCHOOL_ID })
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    expect(journeyDb.listUserSchools).not.toHaveBeenCalled();
  });
});
