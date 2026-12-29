import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  transcriptCsv,
  transcriptDispatchMessage,
  transcriptNextStatuses,
  transcriptReference,
  transcriptSummary,
  transcriptTransition,
  validateTranscriptRequest,
} from "../shared/transcriptCore";

const requestInput = {
  kind: "university" as const,
  copies: 2,
  delivery: "courier" as const,
  destinationName: "University of Lagos",
  destinationAddress: "Akoka, Yaba, Lagos",
  purpose: "Admission",
  contactEmail: "adaeze@example.com",
  feePerCopyNgn: 5000,
  dueDate: "2027-01-15",
};
const request = validateTranscriptRequest(requestInput).request;

describe("transcript request", () => {
  it("validates copies, fee, destination by delivery route and due date", () => {
    expect(validateTranscriptRequest(requestInput).ok).toBe(true);
    expect(request.totalFeeNgn).toBe(10000);
    expect(validateTranscriptRequest({ ...requestInput, copies: 0 }).ok).toBe(false);
    expect(validateTranscriptRequest({ ...requestInput, copies: 11 }).ok).toBe(false);
    expect(validateTranscriptRequest({ ...requestInput, feePerCopyNgn: -1 }).ok).toBe(false);
    expect(validateTranscriptRequest({ ...requestInput, destinationAddress: "" }).errors.join(" ")).toContain("Courier delivery needs");
    expect(validateTranscriptRequest({ ...requestInput, delivery: "email", destinationEmail: "" }).errors.join(" ")).toContain("destination email");
    expect(validateTranscriptRequest({ ...requestInput, delivery: "email", destinationEmail: "not-an-email" }).ok).toBe(false);
    expect(validateTranscriptRequest({ ...requestInput, destinationName: "" }).errors.join(" ")).toContain("Name the university");
    expect(validateTranscriptRequest({ ...requestInput, dueDate: "2027-02-30" }).ok).toBe(false);
    expect(validateTranscriptRequest({ kind: "student_copy", delivery: "pickup", copies: 1, feePerCopyNgn: 0 }).ok).toBe(true);
  });

  it("builds a stable reference from year, admission number and request id", () => {
    expect(transcriptReference({ year: 2026, admissionNo: "ADM-001", requestId: "ab12cd34-ef" }))
      .toBe("TRN-2026-ADM001-AB12CD");
    expect(transcriptReference({ year: 2027, admissionNo: "", requestId: "" }))
      .toBe("TRN-2027-ALUMNUS-NEW");
  });

  it("gates approval on verified identity and clearance", () => {
    const base = { status: "under_review" as const, totalFeeNgn: 10000, delivery: "courier" as const };
    expect(transcriptTransition({ current: base, next: "approved" }).note).toContain("identity");
    expect(transcriptTransition({ current: { ...base, identityVerified: true }, next: "approved" }).note)
      .toContain("Clearance is not recorded");
    expect(transcriptTransition({ current: { ...base, identityVerified: true, feeClearance: true }, next: "approved" }).ok).toBe(true);
    expect(transcriptTransition({ current: { ...base, identityVerified: true, clearanceWaiverReason: "Principal waiver" }, next: "approved" }).ok).toBe(true);
    expect(transcriptTransition({ current: { ...base, identityVerified: true, certificateReady: true }, next: "approved" }).ok).toBe(true);
    // Withheld certificate alone never clears approval.
    expect(transcriptTransition({ current: { ...base, identityVerified: true, certificateReady: false }, next: "approved" }).ok).toBe(false);
  });

  it("gates dispatch on fee settled, destination and courier tracking", () => {
    const ready = {
      status: "ready" as const, totalFeeNgn: 10000, delivery: "courier" as const,
      destinationName: "University of Lagos", destinationAddress: "Akoka, Lagos",
    };
    expect(transcriptTransition({ current: { ...ready, paymentStatus: "unpaid" }, next: "dispatched", trackingReference: "TRK1" }).note)
      .toContain("not marked paid or waived");
    expect(transcriptTransition({ current: { ...ready, paymentStatus: "paid" }, next: "dispatched" }).note)
      .toContain("tracking reference");
    expect(transcriptTransition({ current: { ...ready, paymentStatus: "paid" }, next: "dispatched", trackingReference: "TRK1" }).ok).toBe(true);
    expect(transcriptTransition({ current: { ...ready, paymentStatus: "waived", destinationAddress: null }, next: "dispatched", trackingReference: "TRK1" }).ok).toBe(false);
    const freePickup = { status: "ready" as const, totalFeeNgn: 0, delivery: "pickup" as const, paymentStatus: "waived" as const };
    expect(transcriptTransition({ current: freePickup, next: "dispatched" }).ok).toBe(true);
  });

  it("enforces the status path, reasons and terminal states", () => {
    expect(transcriptNextStatuses("requested")).toContain("under_review");
    expect(transcriptTransition({ current: { status: "requested" }, next: "dispatched" }).ok).toBe(false);
    expect(transcriptTransition({ current: { status: "requested" }, next: "rejected" }).note).toContain("reason");
    expect(transcriptTransition({ current: { status: "requested" }, next: "rejected", reason: "Identity documents do not match" }).ok).toBe(true);
    expect(transcriptTransition({ current: { status: "dispatched" }, next: "delivered" }).ok).toBe(true);
    expect(transcriptNextStatuses("delivered")).toEqual([]);
    expect(transcriptTransition({ current: { status: "delivered" }, next: "cancelled", reason: "x" }).ok).toBe(false);
    expect(transcriptTransition({ current: { status: "cancelled" }, next: "requested" }).ok).toBe(false);
  });

  it("summarises open, overdue and fee records without claiming collection", () => {
    const summary = transcriptSummary([
      { status: "requested", dueDate: "2026-12-01", totalFeeNgn: 10000, paymentStatus: "unpaid" },
      { status: "ready", dueDate: "2027-01-10", totalFeeNgn: 5000, paymentStatus: "paid" },
      { status: "delivered", dueDate: "2026-11-01", totalFeeNgn: 5000, paymentStatus: "paid" },
      { status: "rejected", dueDate: "2026-11-01", totalFeeNgn: 7000, paymentStatus: "unpaid" },
    ], "2026-12-29");
    expect(summary).toMatchObject({ total: 4, open: 2, overdue: 1, ready: 1, delivered: 1, rejected: 1 });
    expect(summary.feesExpectedNgn).toBe(20000);
    expect(summary.feesPaidNgn).toBe(10000);
    expect(summary.note).toContain("nothing is collected or posted");
    expect(transcriptSummary([], "2026-12-29").note).toContain("No transcript requests yet");
  });

  it("builds manual dispatch messages and CSV", () => {
    const ready = transcriptDispatchMessage({
      schoolName: "NSOS Institute", alumnusName: "Adaeze", reference: "TRN-2026-ADM001-AB12CD",
      status: "ready", delivery: "pickup",
    });
    expect(ready).toContain("ready for pickup");
    expect(ready).toContain("valid ID");
    const sent = transcriptDispatchMessage({
      alumnusName: "Adaeze", reference: "TRN-2026-ADM001-AB12CD", status: "dispatched",
      delivery: "courier", destinationName: "University of Lagos", trackingReference: "TRK1",
    });
    expect(sent).toContain("dispatched to University of Lagos");
    expect(sent).toContain("Tracking reference TRK1");
    const csv = transcriptCsv([{
      reference: "TRN-2026-ADM001-AB12CD", name: "Adaeze Okafor", admissionNo: "ADM001",
      graduationYear: 2026, kind: "university", copies: 2, delivery: "courier",
      destinationName: "University of Lagos", status: "dispatched", paymentStatus: "paid",
      totalFeeNgn: 10000, dueDate: "2027-01-15", trackingReference: "TRK1", createdAt: "2026-12-29",
    }]);
    expect(csv.split("\n")).toHaveLength(2);
    expect(csv).toContain("TRN-2026-ADM001-AB12CD,Adaeze Okafor,ADM001,2026,university,2,courier");
  });

  it("wires admin-only server routes, tenant scope and Results screen", () => {
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    const component = readFileSync(new URL("../client/src/components/TranscriptRequest.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    expect(core).toContain("opsTranscriptOverview");
    expect(core).toContain("opsCreateTranscriptRequest");
    expect(core).toContain("opsUpdateTranscriptRequest");
    expect(core).toContain("transcriptTransition");
    expect(core).toContain("opsAlumniOverview");
    expect(core).toContain('kind: "transcript"');
    expect(router).toContain("transcriptOverview: schoolAdminProcedure");
    expect(router).toContain("createTranscriptRequest: schoolAdminProcedure");
    expect(router).toContain("updateTranscriptRequest: schoolAdminProcedure");
    expect(router).toContain('"transcript"');
    expect(component).toContain("Transcript request");
    expect(component).toContain("nothing is collected or posted here");
    expect(component).toContain("Download requests CSV");
    expect(home).toContain("<TranscriptRequest");
  });
});
