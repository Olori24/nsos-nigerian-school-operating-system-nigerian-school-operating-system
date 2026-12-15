import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({ getStoredObjectAccessRecord: vi.fn(), getSchoolMembership: vi.fn(), consumeSharedRateLimit: vi.fn().mockResolvedValue({ allowed: true, retryAfterSeconds: 0 }) }));
const sdk = vi.hoisted(() => ({ authenticateRequest: vi.fn() }));
vi.mock("../server/db", () => db);
vi.mock("../server/_core/sdk", () => ({ sdk }));
vi.mock("../server/_core/env", () => ({ ENV: { forgeApiUrl: "https://forge.example", forgeApiKey: "test-key", rapidfileSecretKey: "rapidfile-test-key" } }));

import { isSafeStorageKey, isStoredObjectAccessAllowed, registerStorageProxy } from "./_core/storageProxy";

type Handler = (req: any, res: any) => Promise<void>;

function route() {
  let handler: Handler | undefined;
  registerStorageProxy({ get: (_path: string, ...handlers: Handler[]) => { handler = handlers[handlers.length - 1]; } } as any);
  return handler!;
}

function response() {
  return { code: 200, body: "", destination: "", status(code: number) { this.code = code; return this; }, send(body: string) { this.body = body; return this; }, set: vi.fn(), redirect(code: number, destination: string) { this.code = code; this.destination = destination; return this; } };
}

describe("storage proxy authorization", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ url: "https://signed.example/object" }) }));
  });

  it("shares one distributed quota across storage aliases and object keys", async () => {
    const registrations: Array<{ path: string; handlers: Handler[] }> = [];
    registerStorageProxy({ get: (path: string, ...handlers: Handler[]) => registrations.push({ path, handlers }) } as any);

    expect(registrations.map(route => route.path)).toEqual(["/file-storage/*", "/manus-storage/*"]);
    for (let index = 0; index < registrations.length; index++) {
      const registration = registrations[index]!;
      expect(registration.handlers).toHaveLength(3);
      const next = vi.fn();
      await registration.handlers[0]!(
        { baseUrl: "", path: `${registration.path.slice(0, -1)}schools/34/file-${index}`, originalUrl: `${registration.path.slice(0, -1)}schools/34/file-${index}`, ip: "203.0.113.7", headers: {} },
        { set: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn() },
        next,
      );
      expect(next).toHaveBeenCalledOnce();
    }
    expect(db.consumeSharedRateLimit).toHaveBeenCalledTimes(2);
    expect(db.consumeSharedRateLimit).toHaveBeenNthCalledWith(1, expect.objectContaining({ namespace: "storage-proxy", route: "storage-proxy", clientKey: "203.0.113.7" }));
    expect(db.consumeSharedRateLimit).toHaveBeenNthCalledWith(2, expect.objectContaining({ namespace: "storage-proxy", route: "storage-proxy", clientKey: "203.0.113.7" }));
  });

  it("rejects unknown and traversal-style keys before signing or authentication", async () => {
    expect(isSafeStorageKey("schools/34/knowledge-library/../secret.txt")).toBe(false);
    const res = response();
    await route()({ params: { 0: "schools/34/knowledge-library/../secret.txt" } }, res);
    expect(res.code).toBe(404);
    expect(db.getStoredObjectAccessRecord).not.toHaveBeenCalled();
    expect(sdk.authenticateRequest).not.toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("allows only selected published website media without a session", async () => {
    db.getStoredObjectAccessRecord.mockResolvedValue({ schoolId: 34, scope: "public_website_media" });
    const res = response();
    await route()({ params: { 0: "schools/34/website-media/logo/brand.png" } }, res);
    expect(res.code).toBe(307);
    expect(res.destination).toBe("https://signed.example/object");
    expect(sdk.authenticateRequest).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith(new URL("https://forge.example/v1/storage/presign/get?path=schools%2F34%2Fwebsite-media%2Flogo%2Fbrand.png"), { headers: { Authorization: "Bearer test-key" } });
  });

  it("allows only selected published Rapidfile website media without a session", async () => {
    db.getStoredObjectAccessRecord.mockResolvedValue({ schoolId: 34, scope: "public_website_media" });
    const key = "schools/34/website-media/logo/rf-Xy7Kq2Lm9P/brand.png";
    const res = response();
    await route()({ params: { 0: key } }, res);
    expect(res.code).toBe(307);
    expect(res.destination).toBe("https://signed.example/object");
    expect(sdk.authenticateRequest).not.toHaveBeenCalled();
    expect(fetch).toHaveBeenCalledWith("https://api.rapidfile.cc/v1/files/Xy7Kq2Lm9P/signed-url", expect.objectContaining({
      method: "POST",
      headers: { Authorization: "Bearer rapidfile-test-key", "Content-Type": "application/json" },
    }));
  });

  it("signs Rapidfile private files only after verifying active school membership and permissions", async () => {
    db.getStoredObjectAccessRecord.mockResolvedValue({ schoolId: 34, scope: "admission_document" });
    sdk.authenticateRequest.mockResolvedValue({ id: 119 });
    db.getSchoolMembership.mockResolvedValue({ schoolId: 34, userId: 119, role: "owner", status: "active" });
    const key = "schools/34/admissions/51/rf-Xy7Kq2Lm9P/passport.png";
    const res = response();
    await route()({ params: { 0: key } }, res);
    expect(res.code).toBe(307);
    expect(res.destination).toBe("https://signed.example/object");
    expect(fetch).toHaveBeenCalledWith("https://api.rapidfile.cc/v1/files/Xy7Kq2Lm9P/signed-url", expect.objectContaining({
      method: "POST",
      headers: { Authorization: "Bearer rapidfile-test-key", "Content-Type": "application/json" },
      body: JSON.stringify({ expiresIn: 3600 }),
    }));
  });

  it("blocks unauthenticated and cross-tenant private document downloads without revealing object existence", async () => {
    db.getStoredObjectAccessRecord.mockResolvedValue({ schoolId: 34, scope: "admission_document" });
    const req = { params: { 0: "schools/34/admissions/51/passport.png" } };
    sdk.authenticateRequest.mockRejectedValue(new Error("no session"));
    const anonymous = response();
    await route()(req, anonymous);
    expect(anonymous.code).toBe(404);
    expect(fetch).not.toHaveBeenCalled();

    sdk.authenticateRequest.mockResolvedValue({ id: 119 });
    db.getSchoolMembership.mockResolvedValue({ schoolId: 35, userId: 119, role: "owner", status: "active" });
    const crossTenant = response();
    await route()(req, crossTenant);
    expect(crossTenant.code).toBe(404);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("permits only active authorized members and a linked uploader for their own family payment evidence", async () => {
    db.getStoredObjectAccessRecord.mockResolvedValue({ schoolId: 34, scope: "payment_evidence", createdBy: 119 });
    sdk.authenticateRequest.mockResolvedValue({ id: 119 });
    db.getSchoolMembership.mockResolvedValue({ schoolId: 34, userId: 119, role: "parent", status: "active" });
    const ownEvidence = response();
    await route()({ params: { 0: "schools/34/cash-assurance/case-5/family-119-proof.png" } }, ownEvidence);
    expect(ownEvidence.code).toBe(307);

    db.getSchoolMembership.mockResolvedValue({ schoolId: 34, userId: 119, role: "parent", status: "inactive" });
    const revoked = response();
    await route()({ params: { 0: "schools/34/cash-assurance/case-5/family-119-proof.png" } }, revoked);
    expect(revoked.code).toBe(404);
  });

  it("keeps File-to-School source artifacts restricted to active owners and administrators", async () => {
    db.getStoredObjectAccessRecord.mockResolvedValue({ schoolId: 34, scope: "knowledge_source" });
    sdk.authenticateRequest.mockResolvedValue({ id: 119 });
    db.getSchoolMembership.mockResolvedValue({ schoolId: 34, userId: 119, role: "teacher", status: "active" });
    const teacher = response();
    await route()({ params: { 0: "schools/34/knowledge-library/source/curriculum.md" } }, teacher);
    expect(teacher.code).toBe(404);

    db.getSchoolMembership.mockResolvedValue({ schoolId: 34, userId: 119, role: "owner", status: "active" });
    const owner = response();
    await route()({ params: { 0: "schools/34/knowledge-library/source/curriculum.md" } }, owner);
    expect(owner.code).toBe(307);
  });

  it("denies anonymous access to unselected website media without signing", async () => {
    db.getStoredObjectAccessRecord.mockResolvedValue({ schoolId: 34, scope: "website_media" });
    sdk.authenticateRequest.mockRejectedValue(new Error("no session"));
    const res = response();
    await route()({ params: { 0: "schools/34/website-media/logo/rf-Xy7Kq2Lm9P/unselected.png" } }, res);
    expect(res.code).toBe(404);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("applies the synthetic tenant/role matrix for selected vs unselected media", () => {
    const owner1 = { schoolId: 34, status: "active", role: "owner" };
    const teacher1 = { schoolId: 34, status: "active", role: "teacher" };
    const parent1 = { schoolId: 34, status: "active", role: "parent" };
    const owner2 = { schoolId: 35, status: "active", role: "owner" };
    const inactiveOwner1 = { schoolId: 34, status: "inactive", role: "owner" };
    // Selected published logo/hero: anonymous allowed.
    expect(isStoredObjectAccessAllowed({ schoolId: 34, scope: "public_website_media" }, {})).toBe(true);
    // Unselected media: management only.
    expect(isStoredObjectAccessAllowed({ schoolId: 34, scope: "website_media" }, {})).toBe(false);
    expect(isStoredObjectAccessAllowed({ schoolId: 34, scope: "website_media" }, { userId: 2, membership: teacher1 })).toBe(false);
    expect(isStoredObjectAccessAllowed({ schoolId: 34, scope: "website_media" }, { userId: 1, membership: owner1 })).toBe(true);
    // Cross-tenant, wrong-role and inactive memberships never qualify.
    expect(isStoredObjectAccessAllowed({ schoolId: 34, scope: "admission_document" }, { userId: 9, membership: owner2 })).toBe(false);
    expect(isStoredObjectAccessAllowed({ schoolId: 34, scope: "admission_document" }, { userId: 3, membership: parent1 })).toBe(false);
    expect(isStoredObjectAccessAllowed({ schoolId: 34, scope: "admission_document" }, { userId: 1, membership: inactiveOwner1 })).toBe(false);
    expect(isStoredObjectAccessAllowed({ schoolId: 34, scope: "admission_document" }, { userId: 2, membership: teacher1 })).toBe(true);
  });
});
