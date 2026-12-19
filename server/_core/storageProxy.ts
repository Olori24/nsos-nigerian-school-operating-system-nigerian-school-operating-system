import type { Express, Request, Response } from "express";
import { rateLimit as expressRateLimit } from "express-rate-limit";
import * as db from "../db";
import { can, isManagementRole, type SchoolRole } from "../roles";
import { createRateLimitMiddleware } from "../security";
import { ENV } from "./env";
import { sdk } from "./sdk";

const RAPIDFILE_API = "https://api.rapidfile.cc/v1";

export function isSafeStorageKey(key: string) {
  return key.length > 0 && key.length <= 1024 && /^[A-Za-z0-9._/-]+$/.test(key) && !key.includes("..") && /^schools\/[1-9]\d*\//.test(key);
}

function rapidfileIdFromKey(key: string) {
  return /(?:^|\/)rf-([A-Za-z0-9_-]{6,64})(?:\/|$)/.exec(key)?.[1];
}

export function canReadStoredObject(record: db.StoredObjectAccessRecord, input: { userId: number; role: SchoolRole }) {
  if (record.scope === "public_website_media") return true;
  if (record.scope === "website_media" || record.scope === "knowledge_source") return isManagementRole(input.role);
  if (record.scope === "admission_document") return can(input.role, "students.read");
  if (record.scope === "curriculum_scheme") return can(input.role, "academics.read");
  return can(input.role, "finance.read") || (can(input.role, "portal.read") && record.createdBy === input.userId);
}

/**
 * Pure tenant/role decision used by the proxy handler (and exercised with
 * synthetic tenants by the staging diagnostic). Selected published website
 * media is the only scope readable without an active same-school membership;
 * every other scope requires an active membership in the owning school plus
 * the scope's role permission. Cross-tenant memberships never qualify.
 */
export function isStoredObjectAccessAllowed(
  record: db.StoredObjectAccessRecord,
  input: { userId?: number; membership?: { schoolId: number; status: string; role: string } | null },
): boolean {
  if (record.scope === "public_website_media") return true;
  const { userId, membership } = input;
  if (userId === undefined || !membership) return false;
  if (membership.schoolId !== record.schoolId || membership.status !== "active") return false;
  return canReadStoredObject(record, { userId, role: membership.role as SchoolRole });
}

async function storageProxyHandler(req: Request, res: Response) {
  const key = (req.params as Record<string, string>)[0];
  if (!key || !isSafeStorageKey(key)) {
    res.status(404).send("File not found");
    return;
  }

  const rapidfileId = rapidfileIdFromKey(key);
  if (rapidfileId && !ENV.rapidfileSecretKey) {
    res.status(500).send("Rapidfile storage is not configured");
    return;
  }
  if (!rapidfileId && (!ENV.forgeApiUrl || !ENV.forgeApiKey)) {
    res.status(503).send("Legacy file storage is not available");
    return;
  }

  try {
    const record = await db.getStoredObjectAccessRecord(key);
    if (!record) {
      res.status(404).send("File not found");
      return;
    }

    if (record.scope !== "public_website_media") {
      let user;
      try {
        user = await sdk.authenticateRequest(req);
      } catch {
        res.status(404).send("File not found");
        return;
      }
      const membership = await db.getSchoolMembership(user.id, record.schoolId);
      if (!isStoredObjectAccessAllowed(record, { userId: user.id, membership })) {
        res.status(404).send("File not found");
        return;
      }
    }

    let downloadUrl: string;
    if (rapidfileId) {
      const rapidfileResp = await fetch(`${RAPIDFILE_API}/files/${encodeURIComponent(rapidfileId)}/signed-url`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${ENV.rapidfileSecretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ expiresIn: 3600 }),
        signal: AbortSignal.timeout(5_000),
      });
      if (!rapidfileResp.ok) {
        console.error("[StorageProxy] Rapidfile signing failed", { status: rapidfileResp.status });
        res.status(502).send("Storage backend error");
        return;
      }
      const signed = await rapidfileResp.json() as { url?: string };
      downloadUrl = signed.url ?? "";
    } else {
      // Legacy fallback is deliberately retained only for pre-migration objects.
      const forgeUrl = new URL("v1/storage/presign/get", ENV.forgeApiUrl.replace(/\/+$/, "") + "/");
      forgeUrl.searchParams.set("path", key);
      const forgeResp = await fetch(forgeUrl, { headers: { Authorization: `Bearer ${ENV.forgeApiKey}` }, signal: AbortSignal.timeout(5_000) });
      if (!forgeResp.ok) {
        console.error("[StorageProxy] legacy storage signing failed", { status: forgeResp.status });
        res.status(502).send("Storage backend error");
        return;
      }
      const signed = await forgeResp.json() as { url?: string };
      downloadUrl = signed.url ?? "";
    }

    if (!downloadUrl) {
      res.status(502).send("Empty signed URL from storage backend");
      return;
    }
    res.set("Cache-Control", record.scope === "public_website_media" ? "public, max-age=300, stale-while-revalidate=600" : "no-store");
    res.redirect(307, downloadUrl);
  } catch (err) {
    console.error("[StorageProxy] failed:", err);
    res.status(502).send("Storage proxy error");
  }
}

function storageProxyRateLimiters() {
  return [
    // Both URL aliases and all object keys share one distributed storage quota.
    createRateLimitMiddleware({ namespace: "storage-proxy", routeKey: "storage-proxy", limit: 600, windowMs: 15 * 60_000 }),
    // Secondary process-local cap gives CodeQL and single-instance deployments
    // an additional guard; it is deliberately higher than the shared limit.
    expressRateLimit({ windowMs: 15 * 60_000, limit: 3_000, standardHeaders: true, legacyHeaders: false }),
  ];
}

export function registerStorageProxy(app: Express) {
  // Keep the old route for saved URLs; new uploads use the provider-neutral route.
  app.get("/file-storage/*", ...storageProxyRateLimiters(), storageProxyHandler);
  app.get("/manus-storage/*", ...storageProxyRateLimiters(), storageProxyHandler);
}
