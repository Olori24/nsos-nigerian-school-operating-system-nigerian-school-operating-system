import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./_core/env", () => ({
  ENV: {
    rapidfileSecretKey: "rapidfile-test-secret",
    forgeApiUrl: "",
    forgeApiKey: "",
  },
}));

import { storagePut } from "./storage";

describe("Rapidfile storage adapter", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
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

  it("publishes approved school website media to the Rapidfile CDN", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({
        file: { id: "AbCdEf1234", url: "https://cdn.rapidfile.cc/AbCdEf1234/logo.png" },
        upload: { method: "PUT", url: "https://upload.rapidfile.test/public" },
      }), { status: 200, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({
        file: { status: "ready", url: "https://cdn.rapidfile.cc/AbCdEf1234/logo.png" },
      }), { status: 200, headers: { "Content-Type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await storagePut("schools/34/website-media/logo/logo.png", Buffer.from("image"), "image/png");

    expect(result.url).toBe("https://cdn.rapidfile.cc/AbCdEf1234/logo.png");
    const createBody = JSON.parse(String(fetchMock.mock.calls[0]?.[1]?.body));
    expect(createBody.acl).toBe("public");
  });
});
