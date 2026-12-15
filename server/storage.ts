// Storage adapter with a staged migration from legacy Forge objects to Rapidfile.
// New writes use Rapidfile when RAPIDFILE_SECRET_KEY is configured. Existing keys
// remain readable through the legacy Forge fallback until their files are migrated.

import { ENV } from "./_core/env";

const RAPIDFILE_API = "https://api.rapidfile.cc/v1";

function getForgeConfig() {
  const forgeUrl = ENV.forgeApiUrl;
  const forgeKey = ENV.forgeApiKey;
  if (!forgeUrl || !forgeKey) {
    throw new Error("Legacy storage is unavailable. Configure RAPIDFILE_SECRET_KEY or the legacy Forge credentials while old files are being migrated.");
  }
  return { forgeUrl: forgeUrl.replace(new RegExp("/+$"), ""), forgeKey };
}

function normalizeKey(relKey: string): string {
  return relKey.replace(new RegExp("^/+"), "");
}

function appendHashSuffix(relKey: string): string {
  const hash = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

function withRapidfileId(key: string, id: string): string {
  const separator = key.lastIndexOf("/");
  if (separator < 0) return `rf-${id}/${key}`;
  return `${key.slice(0, separator)}/rf-${id}/${key.slice(separator + 1)}`;
}

function fileBytes(data: Buffer | Uint8Array | string): Buffer {
  return typeof data === "string" ? Buffer.from(data, "utf8") : Buffer.from(data);
}

function isPublicObject(key: string): boolean {
  return key.startsWith("generated/");
}

export type StoragePutResult = {
  key: string;
  url: string;
  /** ACL confirmed by the provider when available; never a secret. */
  acl?: "private" | "public";
  /** Whether the provider exposed a public delivery URL for this object. */
  hasPublicUrl?: boolean;
};

async function rapidfileRequest(path: string, init: RequestInit = {}) {
  if (!ENV.rapidfileSecretKey) throw new Error("RAPIDFILE_SECRET_KEY is not configured");
  const response = await fetch(`${RAPIDFILE_API}${path}`, {
    signal: AbortSignal.timeout(15_000),
    ...init,
    headers: {
      Authorization: `Bearer ${ENV.rapidfileSecretKey}`,
      ...(init.body ? { "Content-Type": "application/json" } : {}),
    },
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(`Rapidfile request failed (${response.status})${detail ? `: ${detail.slice(0, 300)}` : ""}`);
  }
  return response;
}

async function rapidfileStoragePut(key: string, data: Buffer | Uint8Array | string, contentType: string) {
  const bytes = fileBytes(data);
  const name = key.split("/").pop() || "upload.bin";
  const acl = isPublicObject(key) ? "public" : "private";
  const createResponse = await rapidfileRequest("/uploads", {
    method: "POST",
    body: JSON.stringify({ name, size: bytes.byteLength, type: contentType, acl, customId: key }),
  });
  const created = await createResponse.json() as {
    file?: { id?: string; url?: string | null; status?: string; acl?: string };
    upload?: { method?: string; url?: string };
  };
  if (!created.file?.id || created.upload?.method !== "PUT" || !created.upload.url) {
    throw new Error("Rapidfile returned an unsupported upload response; expected a single-PUT upload.");
  }

  let completed: { file?: { status?: string; url?: string | null; acl?: string } } | null;
  try {
    const uploadResponse = await fetch(created.upload.url, {
      signal: AbortSignal.timeout(30_000),
      method: "PUT",
      headers: { "Content-Type": contentType },
      body: new Blob([bytes as any], { type: contentType }),
    });
    if (!uploadResponse.ok) {
      const detail = await uploadResponse.text().catch(() => "");
      throw new Error(`Rapidfile file upload failed (${uploadResponse.status})${detail ? `: ${detail.slice(0, 300)}` : ""}`);
    }
    completed = await uploadResponse.json().catch(() => null) as typeof completed;
    if (completed?.file?.status !== "ready") {
      throw new Error("Rapidfile upload did not confirm that the file is ready.");
    }
  } catch (error) {
    // Best-effort cleanup so a failed upload never leaves an orphan object.
    await rapidfileRequest(`/files/${encodeURIComponent(created.file.id)}`, { method: "DELETE" }).catch(() => undefined);
    throw error;
  }

  const storedKey = withRapidfileId(key, created.file.id);
  const url = acl === "public"
    ? completed.file.url || created.file.url
    : `/file-storage/${storedKey}`;
  if (!url) throw new Error("Rapidfile did not return a delivery URL for the uploaded file.");
  const confirmedAcl = completed.file?.acl ?? created.file.acl;
  return {
    key: storedKey,
    url,
    acl: confirmedAcl === "private" || confirmedAcl === "public" ? confirmedAcl : acl,
    hasPublicUrl: Boolean(completed.file?.url || created.file.url),
  } satisfies StoragePutResult;
}

async function legacyForgeStoragePut(key: string, data: Buffer | Uint8Array | string, contentType: string) {
  const { forgeUrl, forgeKey } = getForgeConfig();
  const presignUrl = new URL("v1/storage/presign/put", forgeUrl + "/");
  presignUrl.searchParams.set("path", key);
  const presignResp = await fetch(presignUrl, { headers: { Authorization: `Bearer ${forgeKey}` } });
  if (!presignResp.ok) {
    const msg = await presignResp.text().catch(() => presignResp.statusText);
    throw new Error(`Legacy storage presign failed (${presignResp.status}): ${msg}`);
  }
  const { url: uploadUrl } = await presignResp.json() as { url: string };
  if (!uploadUrl) throw new Error("Legacy storage returned an empty presigned URL");
  const uploadResp = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    body: new Blob([fileBytes(data) as any], { type: contentType }),
  });
  if (!uploadResp.ok) throw new Error(`Legacy storage upload failed (${uploadResp.status})`);
  return { key, url: `/manus-storage/${key}` };
}

export async function storagePut(
  relKey: string,
  data: Buffer | Uint8Array | string,
  contentType = "application/octet-stream",
): Promise<StoragePutResult> {
  const key = appendHashSuffix(normalizeKey(relKey));
  if (ENV.rapidfileSecretKey) return rapidfileStoragePut(key, data, contentType);
  return legacyForgeStoragePut(key, data, contentType);
}

export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const key = normalizeKey(relKey);
  return { key, url: `/file-storage/${key}` };
}

export async function storageGetSignedUrl(relKey: string): Promise<string> {
  const key = normalizeKey(relKey);
  const rapidfileSegment = key.split("/").find(segment => segment.startsWith("rf-"));
  const rapidfileId = rapidfileSegment?.slice(3);
  if (rapidfileId && ENV.rapidfileSecretKey) {
    const response = await rapidfileRequest(`/files/${encodeURIComponent(rapidfileId)}/signed-url`, {
      method: "POST",
      body: JSON.stringify({ expiresIn: 3600 }),
    });
    const result = await response.json() as { url?: string };
    if (!result.url) throw new Error("Rapidfile returned an empty signed download URL");
    return result.url;
  }

  const { forgeUrl, forgeKey } = getForgeConfig();
  const getUrl = new URL("v1/storage/presign/get", forgeUrl + "/");
  getUrl.searchParams.set("path", key);
  const resp = await fetch(getUrl, { headers: { Authorization: `Bearer ${forgeKey}` } });
  if (!resp.ok) {
    const msg = await resp.text().catch(() => resp.statusText);
    throw new Error(`Legacy storage signed URL failed (${resp.status}): ${msg}`);
  }
  const { url } = await resp.json() as { url: string };
  if (!url) throw new Error("Legacy storage returned an empty signed URL");
  return url;
}

export function rapidfileIdFromStorageKey(relKey: string): string | undefined {
  return /(?:^|\/)rf-([A-Za-z0-9_-]{6,64})(?:\/|$)/.exec(normalizeKey(relKey))?.[1];
}

/** Delete a Rapidfile object by stored key. Legacy Forge objects are never deleted here. */
export async function storageDelete(relKey: string): Promise<boolean> {
  const rapidfileId = rapidfileIdFromStorageKey(relKey);
  if (!rapidfileId) return false;
  await rapidfileRequest(`/files/${encodeURIComponent(rapidfileId)}`, { method: "DELETE" });
  return true;
}

/**
 * Signed Rapidfile delivery URLs are served from cdn.rapidfile.cc. Only
 * HTTPS URLs on rapidfile.cc (or a subdomain) may be fetched server-side,
 * which keeps a compromised/malformed provider response from turning the
 * diagnostic download into an SSRF primitive.
 */
export function isAllowedRapidfileDownloadUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:"
      && !url.username
      && !url.password
      && (url.hostname === "rapidfile.cc" || url.hostname.endsWith(".rapidfile.cc"));
  } catch {
    return false;
  }
}

/**
 * Download an object through a freshly signed URL without exposing that URL
 * to the caller. Redirects are followed manually (max 3) and every hop must
 * stay on an allowed Rapidfile host; the body is size-capped while streaming.
 */
export async function storageDownloadViaSignedUrl(relKey: string, maxBytes = 64 * 1024): Promise<Buffer> {
  if (!Number.isSafeInteger(maxBytes) || maxBytes <= 0) throw new Error("Invalid download size cap");
  let url = await storageGetSignedUrl(relKey);
  for (let hop = 0; hop <= 3; hop++) {
    if (!isAllowedRapidfileDownloadUrl(url)) {
      throw new Error("Rapidfile returned a signed download URL on an unexpected host");
    }
    const response = await fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15_000) });
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || hop === 3) throw new Error("Rapidfile signed download redirected too many times");
      url = new URL(location, url).toString();
      continue;
    }
    if (!response.ok) throw new Error(`Rapidfile signed download failed (${response.status})`);
    const declared = Number(response.headers.get("content-length") ?? "");
    if (Number.isFinite(declared) && declared > maxBytes) {
      throw new Error("Rapidfile signed download exceeded the size cap");
    }
    if (!response.body) return Buffer.alloc(0);
    const reader = response.body.getReader();
    const chunks: Buffer[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => undefined);
        throw new Error("Rapidfile signed download exceeded the size cap");
      }
      chunks.push(Buffer.from(value));
    }
    return Buffer.concat(chunks);
  }
  throw new Error("Rapidfile signed download redirected too many times");
}
