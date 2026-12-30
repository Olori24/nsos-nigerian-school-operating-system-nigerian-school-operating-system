import { describe, expect, it } from "vitest";
import {
  admissionsPipeline,
  applicationsCsv,
  findActiveDuplicate,
  normalizeGuardianPhone,
  parentStatusView,
  parseApplicationReference,
  type AdmissionApplicationLike,
} from "../shared/admissionsPortalCore";

const base: AdmissionApplicationLike = {
  id: 7,
  applicationNo: "APP-2026-0007",
  firstName: "Ada",
  lastName: "Okafor",
  guardianPhone: "0803 123 4567",
  applyingForClassId: 3,
  status: "submitted",
  submittedAt: "2026-12-20T09:00:00.000Z",
};

describe("admissions portal core", () => {
  it("normalises Nigerian guardian phones for matching", () => {
    expect(normalizeGuardianPhone("0803 123 4567")).toBe("+2348031234567");
    expect(normalizeGuardianPhone("+234 803 123 4567")).toBe("+2348031234567");
    expect(normalizeGuardianPhone("8031234567")).toBe("+2348031234567");
  });

  it("finds an active duplicate for the same child and guardian", () => {
    const found = findActiveDuplicate([base], {
      firstName: " ada ",
      lastName: "OKAFOR",
      guardianPhone: "+2348031234567",
    });
    expect(found?.id).toBe(7);
  });

  it("never blocks a fresh application after decline or enrolment", () => {
    for (const status of ["declined", "enrolled"] as const) {
      expect(
        findActiveDuplicate([{ ...base, status }], {
          firstName: "Ada",
          lastName: "Okafor",
          guardianPhone: "08031234567",
        })
      ).toBeUndefined();
    }
  });

  it("does not match a sibling from the same guardian", () => {
    expect(
      findActiveDuplicate([base], {
        firstName: "Chidi",
        lastName: "Okafor",
        guardianPhone: "08031234567",
      })
    ).toBeUndefined();
  });

  it("parses parent references in every form they were shown", () => {
    expect(parseApplicationReference("APP-2026-0007")).toEqual({
      applicationNo: "APP-2026-0007",
    });
    expect(parseApplicationReference("NSOS-APP-7")).toEqual({
      applicationId: 7,
    });
    expect(parseApplicationReference(" 7 ")).toEqual({ applicationId: 7 });
    expect(parseApplicationReference("!!")).toEqual({});
  });

  it("gives parents a plain label and next step for every status", () => {
    expect(parentStatusView("submitted").step).toBe(1);
    expect(parentStatusView("accepted").label).toBe("Accepted");
    expect(parentStatusView("enrolled").nextStep).toContain("pupil record");
    expect(parentStatusView("declined").nextStep).toContain("school office");
  });

  it("summarises the pipeline with stale applications and class demand", () => {
    const apps: AdmissionApplicationLike[] = [
      base,
      { ...base, id: 8, applicationNo: "APP-8", status: "accepted", submittedAt: "2026-12-28T09:00:00.000Z" },
      { ...base, id: 9, applicationNo: "APP-9", status: "enrolled", applyingForClassId: 4, submittedAt: "2026-12-01T09:00:00.000Z" },
      { ...base, id: 10, applicationNo: "APP-10", status: "declined", applyingForClassId: null, submittedAt: "2026-12-02T09:00:00.000Z" },
    ];
    const pipeline = admissionsPipeline(apps, new Date("2026-12-29T09:00:00.000Z"));
    expect(pipeline.total).toBe(4);
    expect(pipeline.awaitingDecision).toBe(1);
    expect(pipeline.acceptedAwaitingEnrolment).toBe(1);
    expect(pipeline.conversionPercent).toBe(67);
    expect(pipeline.stale).toEqual([
      expect.objectContaining({ id: 7, daysWaiting: 9 }),
    ]);
    expect(pipeline.classDemand[0]).toEqual({ classId: 3, applications: 2 });
  });

  it("exports an applications CSV with class names and plain status", () => {
    const csv = applicationsCsv([base], new Map([[3, "Primary 4"]]));
    expect(csv).toContain("APP-2026-0007,Ada Okafor,'+2348031234567,Primary 4,Application received,2026-12-20");
  });
});
