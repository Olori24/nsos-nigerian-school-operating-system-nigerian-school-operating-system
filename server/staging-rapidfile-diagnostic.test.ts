import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const storage = vi.hoisted(() => ({
  storagePut: vi.fn(),
  storageDownloadViaSignedUrl: vi.fn(),
  storageDelete: vi.fn(),
}));
vi.mock("./storage", () => storage);
// Keep the real access-rule logic out of this unit test's module graph; the
// synthetic matrix itself is covered against the real implementation in
// storage-proxy-authorization.test.ts.
vi.mock("./_core/storageProxy", () => ({
  isStoredObjectAccessAllowed: (record: { scope: string }, input: { membership?: { schoolId: number; status: string; role: string } | null }) => {
    if (record.scope === "public_website_media") return true;
    if (!input.membership || input.membership.schoolId !== 1 || input.membership.status !== "active") return false;
    if (record.scope === "website_media") return input.membership.role === "owner" || input.membership.role === "admin";
    return input.membership.role !== "parent";
  },
}));

type Handler = (req: any, res: any) => Promise<unknown>;

async function handler(): Promise<Handler> {
  vi.resetModules();
  const { registerStagingRapidfileDiagnostic } = await import("./_core/stagingRapidfileDiagnostic");
  let captured: Handler | undefined;
  registerStagingRapidfileDiagnostic({
    get: (_path: string, ...handlers: Handler[]) => { captured = handlers[handlers.length - 1]; },
  } as any);
  return captured!;
}

function response() {
  return {
    code: 200,
    payload: undefined as any,
    set: vi.fn(),
    status(code: number) { this.code = code; return this; },
    json(body: unknown) { this.payload = body; return this; },
  };
}

const storedKey = "schools/999999/website-media/logo/rf-AbCdEf1234/nsos-staging-diagnostic_1234abcd.txt";

describe("staging Rapidfile diagnostic endpoint", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NSOS_STAGING_DIAGNOSTIC = "1";
    process.env.RAPIDFILE_SECRET_KEY = "staging-test-key";
    let payload: Buffer | undefined;
    storage.storagePut.mockImplementation(async (_key: string, data: Buffer) => {
      payload = data;
      return { key: storedKey, url: `/file-storage/${storedKey}`, acl: "private", hasPublicUrl: false };
    });
    storage.storageDownloadViaSignedUrl.mockImplementation(async () => Buffer.from(payload!));
    storage.storageDelete.mockResolvedValue(true);
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("is unavailable unless NSOS_STAGING_DIAGNOSTIC is exactly 1", async () => {
    delete process.env.NSOS_STAGING_DIAGNOSTIC;
    const res = response();
    await (await handler())({}, res);
    expect(res.code).toBe(404);
    expect(storage.storagePut).not.toHaveBeenCalled();
  });

  it("uploads a tiny synthetic private file, verifies signed download bytes, then deletes it", async () => {
    const res = response();
    await (await handler())({}, res);
    expect(res.code).toBe(200);
    expect(res.payload.status).toBe("ok");
    expect(Object.values(res.payload.checks).every(Boolean)).toBe(true);
    expect(Object.values(res.payload.accessChecks).every(Boolean)).toBe(true);
    expect(res.payload.payloadBytes).toBeLessThan(128);
    // No key, file id, signed URL or secret ever leaves the endpoint.
    const serialized = JSON.stringify(res.payload);
    expect(serialized).not.toContain("rf-");
    expect(serialized).not.toContain("staging-test-key");
    expect(serialized).not.toContain("http");
    expect(storage.storagePut).toHaveBeenCalledWith(
      "schools/999999/website-media/logo/nsos-staging-diagnostic.txt",
      expect.any(Buffer),
      "text/plain",
    );
    expect(storage.storageDownloadViaSignedUrl).toHaveBeenCalledWith(storedKey, 4096);
    expect(storage.storageDelete).toHaveBeenCalledWith(storedKey);
  });

  it("fails safely without a Rapidfile key and does not attempt an upload", async () => {
    delete process.env.RAPIDFILE_SECRET_KEY;
    const res = response();
    await (await handler())({}, res);
    expect(res.code).toBe(503);
    expect(res.payload.checks.configured).toBe(false);
    expect(storage.storagePut).not.toHaveBeenCalled();
  });

  it("still deletes the test object when the signed download does not match", async () => {
    storage.storageDownloadViaSignedUrl.mockResolvedValue(Buffer.from("different bytes"));
    const res = response();
    await (await handler())({}, res);
    expect(res.code).toBe(503);
    expect(res.payload.checks.signedDownloadMatches).toBe(false);
    expect(res.payload.checks.deleted).toBe(true);
    expect(storage.storageDelete).toHaveBeenCalledWith(storedKey);
  });

  it("reports failure if the provider exposes a public URL for the private object", async () => {
    let payload: Buffer | undefined;
    storage.storagePut.mockImplementation(async (_key: string, data: Buffer) => {
      payload = data;
      return { key: storedKey, url: `/file-storage/${storedKey}`, acl: "private", hasPublicUrl: true };
    });
    storage.storageDownloadViaSignedUrl.mockImplementation(async () => Buffer.from(payload!));
    const res = response();
    await (await handler())({}, res);
    expect(res.code).toBe(503);
    expect(res.payload.checks.noPublicUrl).toBe(false);
    expect(res.payload.checks.deleted).toBe(true);
  });
});
