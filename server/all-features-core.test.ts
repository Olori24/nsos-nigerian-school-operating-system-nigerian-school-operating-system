import { describe, expect, it } from "vitest";
import { anonymiseRecord, canonicalJson, deletionWorkflowStep, enqueueOffline, markCbtAttempt, messageEligibility, payrollEstimate, publicCbtQuestions, renderTemplate, restoreDrill, retentionDue, scoreStatusTotals, timetableClashes, traitRemark, transportLogDecision, virtualAccountReference, webhookDecision, deserializeOfflineQueue, serializeOfflineQueue } from "../shared/allFeaturesCore";
import { escapeHtml } from "../shared/competitorCore";
import { createHash } from "node:crypto";

describe("all features core", () => {
  it("fees reference is deterministic and webhook replay/signature/exceptions never post", () => {
    expect(virtualAccountReference({ schoolId: 1, studentId: 2, invoiceId: 3 }).reference).toBe(virtualAccountReference({ schoolId: 1, studentId: 2, invoiceId: 3 }).reference);
    expect(virtualAccountReference({ schoolId: 1, studentId: 2 }).liveCollection).toBe(false);
    expect(webhookDecision({ signatureValid: false, seenEventIds: [], eventId: "e1", referenceKnown: true, amountMatches: true }).status).toBe("rejected_signature");
    expect(webhookDecision({ signatureValid: true, seenEventIds: ["e1"], eventId: "e1", referenceKnown: true, amountMatches: true }).status).toBe("duplicate_replay_ignored");
    expect(webhookDecision({ signatureValid: true, seenEventIds: [], eventId: "e2", referenceKnown: false, amountMatches: false }).status).toBe("exception_unknown_reference");
    expect(webhookDecision({ signatureValid: true, seenEventIds: [], eventId: "e3", referenceKnown: true, amountMatches: false }).status).toBe("exception_amount_mismatch");
    expect(webhookDecision({ signatureValid: true, seenEventIds: [], eventId: "e4", referenceKnown: true, amountMatches: true })).toEqual({ status: "matched_synthetic", postToLedger: false });
  });
  it("messaging consent optout and disabled adapter", () => {
    expect(renderTemplate("absence_alert", { guardian: "Mrs A", student: "Tola", school: "Bright School" })).toContain("Tola");
    expect(messageEligibility({ channel: "whatsapp", consent: true, optedOut: true, hasContact: true, providerConfigured: false }).queue).toBe(false);
    expect(messageEligibility({ channel: "sms", consent: false, optedOut: false, hasContact: true, providerConfigured: false }).dispatch).toBe("blocked_no_consent");
    expect(messageEligibility({ channel: "whatsapp", consent: true, optedOut: false, hasContact: true, providerConfigured: false })).toEqual({ queue: true, dispatch: "disabled_without_credentials" });
  });
  it("offline queue dedupe conflict and restart roundtrip", () => {
    const item = { idempotencyKey: "k1", kind: "attendance" as const, entityKey: "class1", payload: { status: "present" }, baseVersion: 1, queuedAt: "2026-12-24T00:00:00Z", status: "queued" as const };
    const first = enqueueOffline([], item);
    expect(enqueueOffline(first.queue, item).outcome).toBe("duplicate_ignored");
    const conflict = enqueueOffline(first.queue, { ...item, idempotencyKey: "k2", payload: { status: "absent" } });
    expect(conflict.outcome).toBe("conflict_flagged");
    expect(deserializeOfflineQueue(serializeOfflineQueue(conflict.queue))).toHaveLength(2);
    expect(deserializeOfflineQueue("not json")).toEqual([]);
  });
  it("cbt hides answers, auto marks and flags expiry", () => {
    const questions = [{ id: "q1", prompt: "2+2", options: ["3", "4"], correctIndex: 1 }, { id: "q2", prompt: "Capital", options: ["Lagos", "Abuja"], correctIndex: 1 }];
    expect(publicCbtQuestions(questions)[0]).not.toHaveProperty("correctIndex");
    const result = markCbtAttempt({ questions, answers: { q1: 1, q2: 0 }, startedAt: "2026-12-24T08:00:00Z", submittedAt: "2026-12-24T09:00:00Z", durationMinutes: 30 });
    expect(result).toMatchObject({ correct: 1, total: 2, percentage: 50, expired: true, autoMarked: true });
  });
  it("timetable teacher class room clashes", () => {
    const existing = [{ classId: 1, teacherId: 9, room: "Room 4", dayOfWeek: "monday", startsAt: "08:00", endsAt: "09:00" }];
    const clashes = timetableClashes({ classId: 1, teacherId: 9, room: "room 4", dayOfWeek: "monday", startsAt: "08:30", endsAt: "09:30" }, existing);
    expect(clashes.map(c => c.type).sort()).toEqual(["class", "room", "teacher"]);
    expect(timetableClashes({ classId: 2, teacherId: 8, room: "Room 5", dayOfWeek: "monday", startsAt: "09:00", endsAt: "10:00" }, existing)).toEqual([]);
    expect(timetableClashes({ classId: 2, dayOfWeek: "monday", startsAt: "10:00", endsAt: "09:00" }, existing)[0].type).toBe("invalid_time");
  });
  it("payroll estimate deducts pension and PAYE, net reconciles", () => {
    const p = payrollEstimate({ grossMonthly: 300000 });
    expect(p.pension).toBe(24000);
    expect(p.paye).toBeGreaterThan(0);
    expect(p.net).toBeCloseTo(p.gross + p.allowances - p.totalDeductions, 2);
    expect(p.estimateOnly).toBe(true);
  });
  it("transport, deletion, retention, remarks, absent exempt", () => {
    expect(transportLogDecision({ routeActive: true, studentOnRoute: false, event: "pickup" }).record).toBe(false);
    expect(deletionWorkflowStep("requested", "execute_synthetic").ok).toBe(false);
    expect(deletionWorkflowStep("approved", "execute_synthetic").next).toBe("executed_synthetic");
    expect(anonymiseRecord({ name: "A", keep: 1 }, ["name"])).toEqual({ name: "[anonymised]", keep: 1 });
    expect(retentionDue([{ id: "a", createdAt: "2020-01-01", retentionDays: 365 }], "2026-01-01")).toEqual(["a"]);
    expect(traitRemark(4.8)).toBe("Excellent.");
    expect(scoreStatusTotals([{ score: 80, maximumScore: 100, status: "present" }, { score: null, maximumScore: 100, status: "absent" }, { score: null, maximumScore: 100, status: "exempt" }])).toMatchObject({ percentage: 80, counted: 1, absent: 1, exempt: 1 });
  });
  it("restore drill checksum, tamper rejection and rollback", () => {
    const rows = [{ id: 1, name: "Synthetic" }];
    const checksumOf = (r: typeof rows) => createHash("sha256").update(canonicalJson(r)).digest("hex");
    const ok = restoreDrill(rows, checksumOf, checksumOf(rows));
    expect(ok.checksumOk).toBe(true);
    expect(ok.rowsAfterRollback).toBe(0);
    expect(restoreDrill(rows, checksumOf, "0".repeat(64)).checksumOk).toBe(false);
    expect(canonicalJson({ b: 1, a: 2 })).toBe(canonicalJson({ a: 2, b: 1 }));
  });
  it("escapes XSS payloads for print and HTML contexts", () => {
    expect(escapeHtml('<script>alert("x")</script>')).not.toContain("<script>");
  });
});
