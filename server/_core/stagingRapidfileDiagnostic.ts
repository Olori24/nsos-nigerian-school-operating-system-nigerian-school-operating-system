import { createHash, randomUUID } from "node:crypto";
import { rateLimit as expressRateLimit } from "express-rate-limit";
import type { Express, Request, Response } from "express";
import { storageDelete, storageDownloadViaSignedUrl, storagePut } from "../storage";
import { isStoredObjectAccessAllowed } from "./storageProxy";

let lastDiagnosticAt = 0;
let diagnosticInFlight = false;

/**
 * Staging-only Rapidfile validation. Enabled only when an operator explicitly
 * sets NSOS_STAGING_DIAGNOSTIC=1 (the Enzonic staging project). Unlike the DB
 * diagnostic it is not auto-enabled on previews, because it performs a real
 * (tiny, synthetic, immediately deleted) write to the configured Rapidfile app.
 */
export function isStagingRapidfileDiagnosticEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.NSOS_STAGING_DIAGNOSTIC === "1";
}

/**
 * Synthetic tenant/role checks for the storage-proxy access rules: selected
 * published logo/hero media is anonymously readable, unselected media is
 * management-only, and cross-tenant or wrong-role members are denied.
 */
export function syntheticStorageAccessChecks() {
  const ownerOfSchool1 = { schoolId: 1, status: "active", role: "owner" };
  const teacherOfSchool1 = { schoolId: 1, status: "active", role: "teacher" };
  const parentOfSchool1 = { schoolId: 1, status: "active", role: "parent" };
  const ownerOfSchool2 = { schoolId: 2, status: "active", role: "owner" };
  const inactiveOwnerOfSchool1 = { schoolId: 1, status: "inactive", role: "owner" };
  return {
    selectedPublishedMediaAnonymous: isStoredObjectAccessAllowed(
      { schoolId: 1, scope: "public_website_media" },
      {},
    ),
    unselectedMediaAnonymousDenied: !isStoredObjectAccessAllowed(
      { schoolId: 1, scope: "website_media" },
      {},
    ),
    unselectedMediaTeacherDenied: !isStoredObjectAccessAllowed(
      { schoolId: 1, scope: "website_media" },
      { userId: 11, membership: teacherOfSchool1 },
    ),
    unselectedMediaOwnerAllowed: isStoredObjectAccessAllowed(
      { schoolId: 1, scope: "website_media" },
      { userId: 10, membership: ownerOfSchool1 },
    ),
    crossTenantOwnerDenied: !isStoredObjectAccessAllowed(
      { schoolId: 1, scope: "admission_document" },
      { userId: 20, membership: ownerOfSchool2 },
    ),
    sameTenantStaffAllowed: isStoredObjectAccessAllowed(
      { schoolId: 1, scope: "admission_document" },
      { userId: 11, membership: teacherOfSchool1 },
    ),
    wrongRoleDenied: !isStoredObjectAccessAllowed(
      { schoolId: 1, scope: "admission_document" },
      { userId: 12, membership: parentOfSchool1 },
    ),
    inactiveMembershipDenied: !isStoredObjectAccessAllowed(
      { schoolId: 1, scope: "admission_document" },
      { userId: 10, membership: inactiveOwnerOfSchool1 },
    ),
  };
}

export function registerStagingRapidfileDiagnostic(app: Express) {
  app.get(
    "/healthz/rapidfile",
    expressRateLimit({ windowMs: 10 * 60_000, limit: 6, standardHeaders: true, legacyHeaders: false }),
    async (_req: Request, res: Response) => {
      res.set("Cache-Control", "no-store");
      if (!isStagingRapidfileDiagnosticEnabled()) {
        return res.status(404).json({ status: "unavailable" });
      }
      const now = Date.now();
      if (diagnosticInFlight || now - lastDiagnosticAt < 30_000) {
        return res.status(429).json({ status: "rate_limited" });
      }
      lastDiagnosticAt = now;
      diagnosticInFlight = true;

      // Fixed tiny synthetic payload; no request input is ever used, so the
      // endpoint cannot be turned into an upload/SSRF oracle. The object key
      // is under a non-existent synthetic school and has no database record,
      // so the storage proxy would 404 it for every caller.
      const payload = Buffer.from(`nsos-rapidfile-staging-diagnostic v1 ${randomUUID()}\n`, "utf8");
      const checks: Record<string, boolean> = {
        configured: Boolean(process.env.RAPIDFILE_SECRET_KEY),
        uploaded: false,
        privateAcl: false,
        noPublicUrl: false,
        signedDownloadMatches: false,
        deleted: false,
      };
      const accessChecks = syntheticStorageAccessChecks();
      let phase = "configure";
      let storedKey: string | undefined;
      try {
        if (!checks.configured) throw new Error("rapidfile_not_configured");
        phase = "upload";
        const stored = await storagePut(
          "schools/999999/website-media/logo/nsos-staging-diagnostic.txt",
          payload,
          "text/plain",
        );
        storedKey = stored.key;
        checks.uploaded = true;
        checks.privateAcl = stored.acl === "private";
        checks.noPublicUrl = stored.hasPublicUrl === false && stored.url.startsWith("/file-storage/");
        phase = "signed_download";
        const downloaded = await storageDownloadViaSignedUrl(stored.key, 4096);
        checks.signedDownloadMatches =
          downloaded.byteLength === payload.byteLength
          && createHash("sha256").update(downloaded).digest("hex")
            === createHash("sha256").update(payload).digest("hex");
      } catch {
        // Never log the error message: provider details could contain signed
        // URLs. Phase + boolean checks are enough to act on.
        console.error("NSOS staging Rapidfile diagnostic failed", { phase });
      } finally {
        if (storedKey) {
          try {
            checks.deleted = await storageDelete(storedKey);
          } catch {
            checks.deleted = false;
            console.error("NSOS staging Rapidfile diagnostic delete failed");
          }
        }
        diagnosticInFlight = false;
      }

      const accessOk = Object.values(accessChecks).every(Boolean);
      const ok = Object.values(checks).every(Boolean) && accessOk;
      return res.status(ok ? 200 : 503).json({
        status: ok ? "ok" : "error",
        storage: "rapidfile",
        ...(ok ? {} : { phase }),
        checks,
        accessChecks,
        payloadBytes: payload.byteLength,
      });
    },
  );
}
