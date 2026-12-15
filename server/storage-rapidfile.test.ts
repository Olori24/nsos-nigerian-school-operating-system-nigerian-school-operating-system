import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./_core/env", () => ({
  ENV: {
    rapidfileSecretKey: "rapidfile-test-secret",
    forgeApiUrl: "",
    forgeApiKey: "",
  },
}));

import { isAllowedRapidfileDownloadUrl, storageDelete, storageDownloadViaSignedUrl, storagePut } from "./storage";

describe("Rapidfile storage adapter", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stores school documents privately and returns a provider-neutral protected URL", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        file: { id: "Xy7Kq2Lm9P" },
        upload: { method: "PUT", url: "https://upload.rapidfile.test/signed" },
      }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        file: { status: "ready", url: null },
      }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await storagePut("schools/34/admissions/51/passport.png", Buffer.from("file-bytes"), "image/png");

    expect(result.key).toContain("schools/34/admissions/51/rf-Xy7Kq2Lm9P/");
    expect(result.url).toBe(`/file-storage/${result.key}`);
    expect(result.acl).toBe("private");
    expect(result.hasPublicUrl).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const createCall = fetchMock.mock.calls[0]!;
    expect(createCall[0]).toBe("https://api.rapidfile.cc/v1/uploads");
    expect(createCall[1]).toMatchObject({
      method: "POST",
      headers: {
        Authorization: "Bearer rapidfile-test-secret",
        "Content-Type": "application/json",
      },
    });
    const createBody = JSON.parse(String(createCall[1]?.body));
    expect(createBody).toMatchObject({
      name: expect.stringMatching(/^passport_[a-f0-9]{8}\.png$/),
      size: 10,
      type: "image/png",
      acl: "private",
    });

    const uploadCall = fetchMock.mock.calls[1]!;
    expect(uploadCall[0]).toBe("https://upload.rapidfile.test/signed");
    expect(uploadCall[1]).toMatchObject({ method: "PUT", headers: { "Content-Type": "image/png" } });
  });

  it("keeps school website media private until the NSOS publishing rules allow access", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        file: { id: "AbCdEf1234", url: null },
        upload: { method: "PUT", url: "https://upload.rapidfile.test/public" },
      }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        file: { status: "ready", url: null },
      }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await storagePut("schools/34/website-media/logo/logo.png", Buffer.from("image"), "image/png");

    expect(result.url).toBe(`/file-storage/${result.key}`);
    const createBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(createBody.acl).toBe("private");
  });

  it("deletes a Rapidfile object by stored key and never deletes legacy keys", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(storageDelete("schools/34/admissions/51/rf-Xy7Kq2Lm9P/passport.png")).resolves.toBe(true);
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.rapidfile.cc/v1/files/Xy7Kq2Lm9P",
      expect.objectContaining({ method: "DELETE" }),
    );
    await expect(storageDelete("schools/34/admissions/51/passport.png")).resolves.toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("downloads through a signed URL only from an allowed Rapidfile host, size-capped", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://cdn.rapidfile.cc/Xy7Kq2Lm9P/smoke.txt?signature=test" }), { status: 200 }))
      .mockResolvedValueOnce(new Response("smoke-bytes", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const bytes = await storageDownloadViaSignedUrl("schools/999999/website-media/logo/rf-Xy7Kq2Lm9P/smoke.txt", 4096);
    expect(bytes.toString("utf8")).toBe("smoke-bytes");
    expect(fetchMock.mock.calls[1]?.[1]).toMatchObject({ redirect: "manual" });

    expect(isAllowedRapidfileDownloadUrl("https://cdn.rapidfile.cc/a/b?signature=x")).toBe(true);
    expect(isAllowedRapidfileDownloadUrl("https://rapidfile.cc.evil.example/a")).toBe(false);
    expect(isAllowedRapidfileDownloadUrl("http://cdn.rapidfile.cc/a")).toBe(false);
    expect(isAllowedRapidfileDownloadUrl("https://user:pass@cdn.rapidfile.cc/a")).toBe(false);
    expect(isAllowedRapidfileDownloadUrl("https://169.254.169.254/latest/meta-data")).toBe(false);
  });

  it("refuses a signed download URL on an unexpected host without fetching it", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://169.254.169.254/latest/meta-data" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      storageDownloadViaSignedUrl("schools/999999/website-media/logo/rf-Xy7Kq2Lm9P/smoke.txt", 4096),
    ).rejects.toThrow("unexpected host");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("enforces the signed-download size cap", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ url: "https://cdn.rapidfile.cc/Xy7Kq2Lm9P/big.bin?signature=test" }), { status: 200 }))
      .mockResolvedValueOnce(new Response("x".repeat(8192), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(
      storageDownloadViaSignedUrl("schools/999999/website-media/logo/rf-Xy7Kq2Lm9P/big.bin", 4096),
    ).rejects.toThrow("size cap");
  });
});
