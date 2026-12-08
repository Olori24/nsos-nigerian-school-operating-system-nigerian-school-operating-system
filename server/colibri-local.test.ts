import { afterEach, describe, expect, it, vi } from "vitest";
import { invokeLLM } from "./_core/llm";
import { ENV } from "./_core/env";

const original = {
  colibriLocalEnabled: ENV.colibriLocalEnabled,
  colibriBaseUrl: ENV.colibriBaseUrl,
  colibriApiKey: ENV.colibriApiKey,
  colibriModel: ENV.colibriModel,
  colibriTimeoutMs: ENV.colibriTimeoutMs,
  forgeApiKey: ENV.forgeApiKey,
  isProduction: ENV.isProduction,
  vercel: process.env.VERCEL,
  vercelEnv: process.env.VERCEL_ENV,
};

afterEach(() => {
  Object.assign(ENV, {
    colibriLocalEnabled: original.colibriLocalEnabled,
    colibriBaseUrl: original.colibriBaseUrl,
    colibriApiKey: original.colibriApiKey,
    colibriModel: original.colibriModel,
    colibriTimeoutMs: original.colibriTimeoutMs,
    forgeApiKey: original.forgeApiKey,
    isProduction: original.isProduction,
  });
  if (original.vercel === undefined) delete process.env.VERCEL;
  else process.env.VERCEL = original.vercel;
  if (original.vercelEnv === undefined) delete process.env.VERCEL_ENV;
  else process.env.VERCEL_ENV = original.vercelEnv;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("local Colibrì LLM transport", () => {
  it("uses the configured loopback endpoint, model ID, and optional token only when enabled", async () => {
    ENV.colibriLocalEnabled = true;
    ENV.isProduction = false;
    ENV.colibriBaseUrl = "http://127.0.0.1:8000/v1";
    ENV.colibriApiKey = "local-test-token";
    ENV.colibriModel = "local-test-model";
    ENV.colibriTimeoutMs = 180000;
    delete process.env.VERCEL;
    const providerFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: "local answer" } }],
        }),
        { status: 200 }
      )
    );
    vi.stubGlobal("fetch", providerFetch);

    await invokeLLM({
      model: "gpt-5-mini",
      messages: [{ role: "user", content: "synthetic prompt" }],
    });

    expect(providerFetch).toHaveBeenCalledTimes(1);
    expect(providerFetch.mock.calls[0]?.[0]).toBe(
      "http://127.0.0.1:8000/v1/chat/completions"
    );
    const init = providerFetch.mock.calls[0]?.[1] as RequestInit;
    expect(init.redirect).toBe("error");
    expect((init.headers as Record<string, string>).authorization).toBe(
      "Bearer local-test-token"
    );
    expect(JSON.parse(String(init.body))).toMatchObject({
      model: "local-test-model",
      messages: [{ role: "user", content: "synthetic prompt" }],
    });
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("does not send Colibrì requests in a deployed environment", async () => {
    ENV.colibriLocalEnabled = true;
    ENV.isProduction = true;
    ENV.colibriModel = "local-test-model";
    const providerFetch = vi.fn();
    vi.stubGlobal("fetch", providerFetch);

    await expect(
      invokeLLM({ messages: [{ role: "user", content: "synthetic prompt" }] })
    ).rejects.toThrow(/local development/);
    expect(providerFetch).not.toHaveBeenCalled();
  });

  it("does not send Colibrì requests from a Vercel preview environment", async () => {
    ENV.colibriLocalEnabled = true;
    ENV.isProduction = false;
    ENV.colibriModel = "local-test-model";
    delete process.env.VERCEL;
    process.env.VERCEL_ENV = "preview";
    const providerFetch = vi.fn();
    vi.stubGlobal("fetch", providerFetch);

    await expect(
      invokeLLM({ messages: [{ role: "user", content: "synthetic prompt" }] })
    ).rejects.toThrow(/local development/);
    expect(providerFetch).not.toHaveBeenCalled();
  });

  it("rejects a non-loopback Colibrì URL", async () => {
    ENV.colibriLocalEnabled = true;
    ENV.isProduction = false;
    ENV.colibriBaseUrl = "https://remote.example/v1";
    ENV.colibriModel = "local-test-model";
    ENV.forgeApiKey = "unused-for-colibri";
    delete process.env.VERCEL;

    await expect(
      invokeLLM({ messages: [{ role: "user", content: "synthetic prompt" }] })
    ).rejects.toThrow(/loopback address/);
  });
});
