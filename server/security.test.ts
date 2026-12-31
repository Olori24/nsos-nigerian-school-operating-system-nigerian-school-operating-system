import { describe, expect, it, vi } from "vitest";
import { buildContentSecurityPolicy, createRateLimitMiddleware, getSecurityHeaders, isTrustedMutationOrigin } from "./security";
import { sanitizeSecurityAuditMetadata } from "./db";
import { requiredProductionEnvironmentErrors } from "./observability";

describe("NSOS security hardening rules", () => {
  it("builds a conservative production browser-security header baseline", () => {
    const headers = getSecurityHeaders(true);
    expect(headers["X-Frame-Options"]).toBe("DENY");
    expect(headers["X-Content-Type-Options"]).toBe("nosniff");
    expect(headers["Strict-Transport-Security"]).toContain("max-age=31536000");
    expect(buildContentSecurityPolicy(true)).toContain("frame-ancestors 'none'");
    expect(buildContentSecurityPolicy(true)).toContain("upgrade-insecure-requests");
    expect(buildContentSecurityPolicy(true)).toContain("script-src 'self' https://agent.nsos.top;");
    expect(buildContentSecurityPolicy(true)).not.toContain("script-src 'self' https: ");
    expect(buildContentSecurityPolicy(true)).not.toContain("fonts." + "googleapis.com");
    expect(buildContentSecurityPolicy(true)).not.toContain("fonts." + "gstatic.com");
  });

  it("enforces a shared limiter decision at the Express boundary", async () => {
    const middleware = createRateLimitMiddleware({ namespace: "test", limit: 2, windowMs: 1_000, consume: async () => ({ allowed: false, retryAfterSeconds: 9 }) });
    const response = { set: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn() };
    const next = vi.fn();
    await middleware({ baseUrl: "/api", path: "/trpc/test", originalUrl: "/api/trpc/test", ip: "127.0.0.1" } as any, response as any, next);
    expect(response.status).toHaveBeenCalledWith(429);
    expect(response.set).toHaveBeenCalledWith({ "Cache-Control": "no-store", "Retry-After": "9" });
    expect(next).not.toHaveBeenCalled();
  });

  it("logs only safe database error identifiers when shared rate-limit storage fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const middleware = createRateLimitMiddleware({
      namespace: "test",
      limit: 2,
      windowMs: 1_000,
      consume: async () => {
        const error = new Error("sensitive database connection details");
        Object.assign(error, { code: "ER_NO_SUCH_TABLE" });
        throw error;
      },
    });
    const response = { set: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn() };
    await middleware({ baseUrl: "/api", path: "/trpc/test", originalUrl: "/api/trpc/test", ip: "127.0.0.1" } as any, response as any, vi.fn());
    expect(response.status).toHaveBeenCalledWith(503);
    expect(log).toHaveBeenCalledWith("[NSOS request protection] rate-limit storage failed", {
      errorName: "Error",
      errorCode: "ER_NO_SUCH_TABLE",
    });
    expect(JSON.stringify(log.mock.calls)).not.toContain("sensitive database connection details");
    log.mockRestore();
  });

  it("extracts safe database identifiers from nested rate-limit errors without logging messages", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const middleware = createRateLimitMiddleware({
      namespace: "test",
      limit: 2,
      windowMs: 1_000,
      consume: async () => {
        const cause = Object.assign(new Error("Table 'private_db.rate_limit_buckets' doesn't exist"), { code: "ER_NO_SUCH_TABLE" });
        throw new Error("Query execution failed", { cause });
      },
    });
    const response = { set: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn() };
    await middleware({ baseUrl: "/api", path: "/trpc/test", originalUrl: "/api/trpc/test", ip: "127.0.0.1" } as any, response as any, vi.fn());
    expect(response.status).toHaveBeenCalledWith(503);
    expect(log.mock.calls[0]?.[1]).toEqual({ errorName: "Error", errorCode: "ER_NO_SUCH_TABLE" });
    expect(JSON.stringify(log.mock.calls)).not.toContain("private_db");
    expect(JSON.stringify(log.mock.calls)).not.toContain("Query execution failed");
    log.mockRestore();
  });

  it("classifies missing application secret without logging its message", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const middleware = createRateLimitMiddleware({
      namespace: "test",
      limit: 2,
      windowMs: 1_000,
      consume: async () => { throw new Error("Provider credentials cannot be stored until the application secret is configured."); },
    });
    const response = { set: vi.fn(), status: vi.fn().mockReturnThis(), json: vi.fn() };
    await middleware({ baseUrl: "/api", path: "/trpc/test", originalUrl: "/api/trpc/test", ip: "127.0.0.1" } as any, response as any, vi.fn());
    expect(response.status).toHaveBeenCalledWith(503);
    expect(log.mock.calls[0]?.[1]).toEqual({ errorName: "Error", errorCode: "APP_SECRET_NOT_CONFIGURED" });
    expect(JSON.stringify(log.mock.calls)).not.toContain("application secret is configured");
    log.mockRestore();
  });

  it("requires production session secrets to be at least 32 characters", () => {
    const base = { isProduction: true, appId: "app", databaseUrl: "mysql://db", oAuthServerUrl: "https://auth.example" };
    expect(requiredProductionEnvironmentErrors({ ...base, cookieSecret: "short" })).toContain("JWT_SECRET is required in production.");
    expect(requiredProductionEnvironmentErrors({ ...base, cookieSecret: "12345678901234567890123456789012" })).not.toContain("JWT_SECRET is required in production.");
  });

  it("allows same-origin state changes and redacts sensitive audit metadata", () => {
    expect(isTrustedMutationOrigin("https://nsos-system-uhkdscaf.manus.space", "https", "nsos-system-uhkdscaf.manus.space")).toBe(true);
    expect(isTrustedMutationOrigin("https://attacker.example", "https", "nsos-system-uhkdscaf.manus.space")).toBe(false);
    expect(isTrustedMutationOrigin(undefined, "https", "nsos-system-uhkdscaf.manus.space")).toBe(false);
    expect(sanitizeSecurityAuditMetadata({ provider: "termii", apiKey: "secret", recipientPhone: "2348031234567", deliveryTracking: "pending" })).toEqual({ provider: "termii", apiKey: "[REDACTED]", recipientPhone: "[REDACTED]", deliveryTracking: "pending" });
    expect(sanitizeSecurityAuditMetadata({ approvalNote: "Reviewed against the approved termly fee schedule." })).toEqual({ approvalNote: "Reviewed against the approved termly fee schedule." });
  });
});
