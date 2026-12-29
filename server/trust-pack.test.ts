import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  auditCategory,
  auditCategoryCounts,
  auditEventLabel,
  backupFileName,
  backupFreshness,
  backupManifestSummary,
  canOpenTrustPack,
  stripSensitiveBackupFields,
} from "../shared/trustPackCore";

describe("Trust pack and backup core", () => {
  it("groups fee, score, attendance, parent and data changes in plain words", () => {
    expect(auditCategory("payment_recorded")).toBe("fees");
    expect(auditCategory("invoices_bulk_created")).toBe("fees");
    expect(auditCategory("scores_bulk_entered")).toBe("scores");
    expect(auditCategory("attendance_bulk_recorded")).toBe("attendance");
    expect(auditCategory("absence_alerts_queued")).toBe("attendance");
    expect(auditCategory("whatsapp_desk_queued")).toBe("parents");
    expect(auditCategory("school_data_exported")).toBe("data");
    expect(auditCategory("staff_setup_invitation_sent")).toBe("people");
    expect(auditEventLabel("school_data_exported")).toBe("School backup exported");
    expect(auditEventLabel("scores_bulk_entered")).toBe("Scores entered");
    expect(auditEventLabel("ops_cbt_exam_recorded")).toBe("Cbt exam");
    const counts = auditCategoryCounts([
      { eventType: "payment_recorded" },
      { eventType: "scores_bulk_entered" },
      { eventType: "scores_bulk_entered" },
    ]);
    expect(counts.fees).toBe(1);
    expect(counts.scores).toBe(2);
  });

  it("daily backup is due 24 hours after the last download", () => {
    const now = new Date("2026-12-29T12:00:00.000Z");
    expect(backupFreshness(null, now).status).toBe("never");
    expect(backupFreshness("not a date", now).status).toBe("never");
    expect(backupFreshness("2026-12-29T06:00:00.000Z", now)).toMatchObject({ status: "fresh", hoursSince: 6 });
    expect(backupFreshness("2026-12-28T11:00:00.000Z", now)).toMatchObject({ status: "due", hoursSince: 25 });
    expect(backupFreshness("2026-12-29T06:00:00.000Z", now).nextDueAt).toBe("2026-12-30T06:00:00.000Z");
  });

  it("manifest totals records and only owner and admin can open the pack", () => {
    expect(backupManifestSummary([
      { key: "students", label: "Pupils", records: 120 },
      { key: "scores", label: "Scores", records: 0 },
    ])).toEqual({ tables: 2, totalRecords: 120, emptyTables: ["scores"] });
    expect(canOpenTrustPack("owner")).toBe(true);
    expect(canOpenTrustPack("admin")).toBe(true);
    expect(canOpenTrustPack("teacher")).toBe(false);
    expect(canOpenTrustPack("finance")).toBe(false);
    expect(canOpenTrustPack("parent")).toBe(false);
    expect(backupFileName("Bright Future School!", "2026-12-29T12:00:00.000Z")).toBe("nsos-bright-future-school-backup-2026-12-29.json");
  });

  it("backup stripping removes secrets at any depth and keeps school records", () => {
    const cleaned = stripSensitiveBackupFields({
      students: [{ firstName: "Tobi", password: "no", nested: { apiKey: "no", score: 80 } }],
      encryptedAccountNumber: "no",
      pinHash: "no",
    });
    expect(cleaned).toEqual({ students: [{ firstName: "Tobi", nested: { score: 80 } }] });
    expect(JSON.stringify(cleaned)).not.toContain("no\"");
  });

  it("panel sits in Reports, backup and audit locked to owner and admin", () => {
    const panel = readFileSync(new URL("../client/src/components/TrustPack.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    expect(home).toContain("<TrustPack schoolId={schoolId}");
    expect(panel).toContain("Trust pack and backup");
    expect(panel).toContain("Download backup now");
    expect(panel).toContain("Audit trail");
    expect(panel).toContain("Only the owner and administrators can open this panel");
    expect(core).toContain("trustPackOverview");
    expect(core).toContain("schoolBackupTables");
    expect(core).toContain("checksum");
    expect(router).toContain("pack: schoolAdminProcedure");
    expect(router).toContain("exportSchool: schoolAdminProcedure");
    expect(router).toContain("auditEvents: schoolAdminProcedure");
    expect(router).not.toContain('exportSchool: managementProcedure("students.read")');
  });
});
