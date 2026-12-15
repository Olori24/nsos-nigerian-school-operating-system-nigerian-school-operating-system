import express from "express";
import { createServer, request as httpRequest } from "node:http";
import { afterEach, describe, expect, it, vi } from "vitest";
import { authRoutePolicies, registerEmailAuthRoutes, registerGoogleAuthRoutes } from "./auth";
import * as database from "./db";
import { normaliseAuthEmail } from "./db";
import { sdk } from "./_core/sdk";

async function withAuthRouteServer<T>(run: (origin: string) => Promise<T>) {
  const app = express();
  app.use(express.json());
  const allowRateLimit = () => (_req: any, _res: any, next: () => void) => next();
  registerGoogleAuthRoutes(app, allowRateLimit as any);
  registerEmailAuthRoutes(app, allowRateLimit as any);
  const server = createServer(app);
  await new Promise<void>(resolve => server.listen(0, "127.0.0.1", resolve));
  const address = server.address();
  if (!address || typeof address === "string") throw new Error("Test server did not bind to a local port.");
  try {
    return await run(`http://127.0.0.1:${address.port}`);
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

async function requestRoute(url: string, input: { method?: string; headers?: Record<string, string>; body?: string } = {}) {
  const target = new URL(url);
  return new Promise<{ status: number; headers: Record<string, string | string[] | undefined>; body: string }>((resolve, reject) => {
    const request = httpRequest({ hostname: target.hostname, port: target.port, path: `${target.pathname}${target.search}`, method: input.method ?? "GET", headers: input.headers }, response => {
      const chunks: Buffer[] = [];
      response.on("data", chunk => chunks.push(Buffer.from(chunk)));
      response.on("end", () => resolve({ status: response.statusCode ?? 0, headers: response.headers, body: Buffer.concat(chunks).toString("utf8") }));
    });
    request.on("error", reject);
    if (input.body) request.write(input.body);
    request.end();
  });
}

function getGoogleState(setCookie: string | string[] | undefined) {
  const cookie = Array.isArray(setCookie) ? setCookie[0] : setCookie;
  const encodedState = cookie?.match(/__Host-google_oauth_state=([^;]+)/)?.[1];
  if (!encodedState) throw new Error("Google state cookie was not set.");
  return JSON.parse(decodeURIComponent(encodedState)) as { state: string; origin: string };
}

function headerText(value: string | string[] | undefined) {
  return Array.isArray(value) ? value.join("\n") : value ?? "";
}

function getEmailLinkStateCookie(setCookie: string | string[] | undefined) {
  const cookie = headerText(setCookie).split("\n").find(value => /^__Host-email_identity_link_[a-f0-9]{64}=/.test(value));
  return cookie?.split(";", 1)[0];
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("external authentication policy", () => {
  it("normalises a valid passwordless-email address", () => {
    expect(normaliseAuthEmail("  ADMIN@Greener-Future.edu.ng ")).toBe("admin@greener-future.edu.ng");
  });

  it("rejects malformed and oversized email input without ambiguous regex matching", () => {
    expect(() => normaliseAuthEmail("user@@example.com")).toThrow("Enter a valid email address.");
    expect(() => normaliseAuthEmail("user@example..com")).toThrow("Enter a valid email address.");
    expect(() => normaliseAuthEmail(`${"a".repeat(321)}@example.com`)).toThrow("Enter a valid email address.");
    const adversarial = `${"!@".repeat(10_000)}!.${"!.".repeat(10_000)}`;
    expect(() => normaliseAuthEmail(adversarial)).toThrow("Enter a valid email address.");
  });

  it("rejects malformed passwordless-email addresses", () => {
    expect(() => normaliseAuthEmail("not-an-email")).toThrow("Enter a valid email address.");
  });

  it("allows only an exact HTTPS origin or a local HTTP development origin", () => {
    expect(authRoutePolicies.validOrigin("https://nsos-system-uhkdscaf.manus.space")).toBe("https://nsos-system-uhkdscaf.manus.space");
    expect(authRoutePolicies.validOrigin("http://localhost:3000")).toBe("http://localhost:3000");
    expect(authRoutePolicies.validOrigin("https://nsos-system-uhkdscaf.manus.space/unsafe-path")).toBeUndefined();
    expect(authRoutePolicies.validOrigin("http://school.example.ng")).toBeUndefined();
  });

  it("requires an exact browser-bound OAuth state match", () => {
    expect(authRoutePolicies.matchesState("secure-state", "secure-state")).toBe(true);
    expect(authRoutePolicies.matchesState("secure-state", "other-state")).toBe(false);
    expect(authRoutePolicies.matchesState("secure-state", undefined)).toBe(false);
  });

  it("accepts only the expected one-time email-link token shape", () => {
    expect(authRoutePolicies.validMagicLinkToken("a".repeat(43))).toBe(true);
    expect(authRoutePolicies.validMagicLinkToken("a".repeat(42))).toBe(false);
    expect(authRoutePolicies.validMagicLinkToken("a".repeat(42) + "+")).toBe(false);
  });

  it("accepts a standard Resend sender form and rejects unsafe sender values", () => {
    expect(authRoutePolicies.normaliseAuthSender("NSOS <onboarding@resend.dev>")).toBe("NSOS <onboarding@resend.dev>");
    expect(() => authRoutePolicies.normaliseAuthSender("NSOS <onboarding@resend.dev>\r\nBcc: attacker@example.com")).toThrow("not configured safely");
  });

  it("rejects route starts that do not provide a safe application origin", async () => {
    await withAuthRouteServer(async origin => {
      const googleResponse = await fetch(`${origin}/api/auth/google/start`, { redirect: "manual" });
      expect(googleResponse.status).toBe(400);
      const emailResponse = await fetch(`${origin}/api/auth/email/request`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: "person@example.ng" }) });
      expect(emailResponse.status).toBe(400);
    });
  });

  it("starts Google sign-in only with a safe origin and issues a browser-bound state cookie", async () => {
    await withAuthRouteServer(async origin => {
      const response = await fetch(`${origin}/api/auth/google/start?origin=${encodeURIComponent("https://nsos-system-uhkdscaf.manus.space")}`, { redirect: "manual" });
      expect(response.status).toBe(302);
      expect(response.headers.get("location")).toContain("accounts.google.com/o/oauth2/v2/auth");
      expect(response.headers.get("set-cookie")).toContain("__Host-google_oauth_state=");
    });
  });

  it("rejects a Google callback whose state does not match the browser-bound cookie", async () => {
    await withAuthRouteServer(async origin => {
      const start = await requestRoute(`${origin}/api/auth/google/start?origin=${encodeURIComponent("https://nsos-system-uhkdscaf.manus.space")}`);
      const callback = await requestRoute(`${origin}/api/auth/google/callback?code=fake-code&state=wrong-state`, { headers: { cookie: String(start.headers["set-cookie"]) } });
      expect(callback.status).toBe(403);
      expect(callback.body).toContain("could not be verified");
    });
  });

  it("handles a failed Google provider exchange without creating a session", async () => {
    const providerFetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400 }));
    vi.stubGlobal("fetch", providerFetch);
    await withAuthRouteServer(async origin => {
      const start = await requestRoute(`${origin}/api/auth/google/start?origin=${encodeURIComponent("https://nsos-system-uhkdscaf.manus.space")}`);
      const state = getGoogleState(start.headers["set-cookie"]);
      const callback = await requestRoute(`${origin}/api/auth/google/callback?code=fake-code&state=${encodeURIComponent(state.state)}`, { headers: { cookie: String(start.headers["set-cookie"]) } });
      expect(callback.status).toBe(502);
      expect(headerText(callback.headers["set-cookie"])).toContain("__Host-google_oauth_state=;");
      expect(providerFetch).toHaveBeenCalledTimes(1);
    });
  });

  it("issues a short-lived non-sensitive success notice only after verified Google sign-in completes", async () => {
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: "access-token" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ sub: "google-subject", email: "school.user@example.ng", email_verified: true, name: "School User", picture: "https://lh3.googleusercontent.com/a/verified-profile" }), { status: 200 })));
    const resolveIdentity = vi.spyOn(database, "resolveExternalAuthIdentity").mockResolvedValue({ id: 12, openId: "external:google:12", name: "School User", email: "school.user@example.ng", avatarUrl: "https://lh3.googleusercontent.com/a/verified-profile", loginMethod: "google" } as any);
    vi.spyOn(database, "createUserSession").mockResolvedValue("google-test-session");
    await withAuthRouteServer(async origin => {
      const start = await requestRoute(`${origin}/api/auth/google/start?origin=${encodeURIComponent("https://nsos-system-uhkdscaf.manus.space")}`);
      const state = getGoogleState(start.headers["set-cookie"]);
      const callback = await requestRoute(`${origin}/api/auth/google/callback?code=verified-code&state=${encodeURIComponent(state.state)}`, { headers: { cookie: String(start.headers["set-cookie"]) } });
      expect(callback.status).toBe(302);
      expect(callback.headers.location).toBe("https://nsos-system-uhkdscaf.manus.space/app");
      expect(headerText(callback.headers["set-cookie"])).toContain("__Host-google_signin_notice=google_success");
      expect(headerText(callback.headers["set-cookie"])).toContain("Max-Age=60");
      expect(resolveIdentity).toHaveBeenCalledWith(expect.objectContaining({ avatarUrl: "https://lh3.googleusercontent.com/a/verified-profile" }));
    });
  });

  it("returns an actionable conflict when the wrong Google account is selected during linking", async () => {
    const user = { id: 81, openId: "legacy-user-81", name: "School Owner", email: "owner@example.ng", loginMethod: "legacy", role: "user", sessionId: "active-session-81" };
    vi.spyOn(sdk, "authenticateRequest").mockResolvedValue(user as any);
    const linkIdentity = vi.spyOn(database, "linkExternalAuthIdentity").mockRejectedValue(new Error("The verified provider email must match the signed-in NSOS account email."));
    vi.stubGlobal("fetch", vi.fn()
      .mockResolvedValueOnce(new Response(JSON.stringify({ access_token: "access-token" }), { status: 200 }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ sub: "google-subject", email: "different@example.ng", email_verified: true }), { status: 200 })));

    await withAuthRouteServer(async origin => {
      const sessionCookie = "app_session_id=existing-session-token";
      const start = await requestRoute(origin + "/api/auth/google/link/start?origin=" + encodeURIComponent("https://nsos.top"), { headers: { cookie: sessionCookie } });
      expect(start.status).toBe(302);
      const state = getGoogleState(start.headers["set-cookie"]);
      const stateCookie = headerText(start.headers["set-cookie"]).split("\n")[0]?.split(";", 1)[0];
      const callback = await requestRoute(origin + "/api/auth/google/callback?code=verified-code&state=" + encodeURIComponent(state.state), { headers: { cookie: stateCookie + "; " + sessionCookie } });
      expect(callback.status).toBe(409);
      expect(callback.body).toContain("choose the Google account with the matching email");
      expect(linkIdentity).toHaveBeenCalledWith({ userId: 81, provider: "google", providerSubject: "google-subject", email: "different@example.ng" });
    });
  });

  it("accepts a passwordless-email request only after the provider accepts delivery", async () => {
    const token = "a".repeat(43);
    vi.spyOn(database, "createAuthMagicLink").mockResolvedValue(token);
    const providerFetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "email_123" }), { status: 200 }));
    vi.stubGlobal("fetch", providerFetch);
    await withAuthRouteServer(async origin => {
      const response = await requestRoute(`${origin}/api/auth/email/request`, { method: "POST", headers: { origin: "https://nsos-system-uhkdscaf.manus.space", "content-type": "application/json" }, body: JSON.stringify({ email: "parent@example.ng", origin: "https://nsos-system-uhkdscaf.manus.space" }) });
      expect(response.status).toBe(202);
      expect(response.body).toContain("sign-in links");
      expect(providerFetch).toHaveBeenCalledTimes(1);
      expect((providerFetch.mock.calls[0]?.[1] as RequestInit).signal).toBeTruthy();
    });
  });

  it("does not report passwordless-email delivery success when the provider rejects the request", async () => {
    vi.spyOn(database, "createAuthMagicLink").mockResolvedValue("a".repeat(43));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "provider unavailable" }), { status: 503 })));
    await withAuthRouteServer(async origin => {
      const response = await requestRoute(`${origin}/api/auth/email/request`, { method: "POST", headers: { origin: "https://nsos-system-uhkdscaf.manus.space", "content-type": "application/json" }, body: JSON.stringify({ email: "parent@example.ng", origin: "https://nsos-system-uhkdscaf.manus.space" }) });
      expect(response.status).toBe(503);
      expect(response.body).toContain("could not send");
    });
  });

  it("fails closed when the passwordless-email provider times out", async () => {
    vi.spyOn(database, "createAuthMagicLink").mockResolvedValue("a".repeat(43));
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("provider deadline exceeded", "TimeoutError")));
    await withAuthRouteServer(async origin => {
      const response = await requestRoute(`${origin}/api/auth/email/request`, { method: "POST", headers: { origin: "https://nsos-system-uhkdscaf.manus.space", "content-type": "application/json" }, body: JSON.stringify({ email: "parent@example.ng", origin: "https://nsos-system-uhkdscaf.manus.space" }) });
      expect(response.status).toBe(503);
      expect(response.body).toContain("could not send");
    });
  });

  it("fails closed when the Google token provider times out", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new DOMException("provider deadline exceeded", "TimeoutError")));
    const createSession = vi.spyOn(database, "createUserSession");
    await withAuthRouteServer(async origin => {
      const start = await requestRoute(`${origin}/api/auth/google/start?origin=${encodeURIComponent("https://nsos-system-uhkdscaf.manus.space")}`);
      const state = getGoogleState(start.headers["set-cookie"]);
      const callback = await requestRoute(`${origin}/api/auth/google/callback?code=slow-code&state=${encodeURIComponent(state.state)}`, { headers: { cookie: String(start.headers["set-cookie"]) } });
      expect(callback.status).toBe(502);
      expect(createSession).not.toHaveBeenCalled();
    });
  });


  it("links a verified email to the same authenticated account without creating a replacement session", async () => {
    const user = { id: 81, openId: "legacy-user-81", name: "School Owner", email: "owner@example.ng", loginMethod: "legacy", role: "user", sessionId: "active-session-81" };
    vi.spyOn(sdk, "authenticateRequest").mockResolvedValue(user as any);
    vi.spyOn(database, "createAuthMagicLink").mockResolvedValue("m".repeat(43));
    vi.spyOn(database, "getAuthMagicLink").mockResolvedValue({ purpose: "identity_link", initiatingUserId: 81, initiatingSessionId: "active-session-81" } as any);
    vi.spyOn(database, "consumeAuthMagicLink").mockResolvedValue({ email: "owner@example.ng", redirectOrigin: "https://nsos.top", purpose: "identity_link" } as any);
    const linkIdentity = vi.spyOn(database, "linkExternalAuthIdentity").mockResolvedValue(user as any);
    const createSession = vi.spyOn(database, "createUserSession");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "email_link_81" }), { status: 200 })));

    await withAuthRouteServer(async origin => {
      const sessionCookie = "app_session_id=existing-session-token";
      const start = await requestRoute(origin + "/api/auth/email/link", {
        method: "POST",
        headers: { origin: "https://nsos.top", "content-type": "application/json", cookie: sessionCookie },
        body: JSON.stringify({ email: "owner@example.ng", origin: "https://nsos.top" }),
      });
      expect(start.status).toBe(202);
      const setCookie = headerText(start.headers["set-cookie"]);
      const stateCookie = getEmailLinkStateCookie(start.headers["set-cookie"]);
      expect(stateCookie).toBeTruthy();
      const callback = await requestRoute(origin + "/api/auth/email/verify?token=" + "m".repeat(43), { headers: { cookie: sessionCookie + "; " + stateCookie } });
      expect(callback.status).toBe(302);
      expect(callback.headers.location).toBe("https://nsos.top/app?identityLinked=email");
      expect(linkIdentity).toHaveBeenCalledWith({ userId: 81, provider: "email", providerSubject: "owner@example.ng", email: "owner@example.ng" });
      expect(createSession).not.toHaveBeenCalled();
    });
  });

  it("rejects email identity linking if the account session changes before confirmation", async () => {
    const user = { id: 81, openId: "legacy-user-81", name: "School Owner", email: "owner@example.ng", loginMethod: "legacy", role: "user", sessionId: "active-session-81" };
    vi.spyOn(sdk, "authenticateRequest").mockResolvedValueOnce(user as any).mockResolvedValueOnce({ ...user, sessionId: "replacement-session" } as any);
    vi.spyOn(database, "createAuthMagicLink").mockResolvedValue("m".repeat(43));
    vi.spyOn(database, "getAuthMagicLink").mockResolvedValue({ purpose: "identity_link", initiatingUserId: 81, initiatingSessionId: "active-session-81" } as any);
    vi.spyOn(database, "consumeAuthMagicLink").mockResolvedValue({ email: "owner@example.ng", redirectOrigin: "https://nsos.top", purpose: "identity_link" } as any);
    const linkIdentity = vi.spyOn(database, "linkExternalAuthIdentity");
    const consumeLink = vi.spyOn(database, "consumeAuthMagicLink");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "email_link_81" }), { status: 200 })));

    await withAuthRouteServer(async origin => {
      const sessionCookie = "app_session_id=existing-session-token";
      const start = await requestRoute(origin + "/api/auth/email/link", {
        method: "POST",
        headers: { origin: "https://nsos.top", "content-type": "application/json", cookie: sessionCookie },
        body: JSON.stringify({ email: "owner@example.ng", origin: "https://nsos.top" }),
      });
      expect(start.status).toBe(202);
      const stateCookie = getEmailLinkStateCookie(start.headers["set-cookie"]);
      expect(stateCookie).toBeTruthy();
      const callback = await requestRoute(origin + "/api/auth/email/verify?token=" + "m".repeat(43), { headers: { cookie: sessionCookie + "; " + stateCookie } });
      expect(callback.status).toBe(403);
      expect(callback.body).toContain("session changed or expired");
      expect(linkIdentity).not.toHaveBeenCalled();
      expect(consumeLink).not.toHaveBeenCalled();
    });
  });


  it("keeps overlapping email-link confirmations isolated to their own browser cookies", async () => {
    const user = { id: 81, openId: "legacy-user-81", name: "School Owner", email: "owner@example.ng", loginMethod: "legacy", role: "user", sessionId: "active-session-81" };
    const tokenA = "m".repeat(43);
    const tokenB = "n".repeat(43);
    vi.spyOn(sdk, "authenticateRequest").mockResolvedValue(user as any);
    vi.spyOn(database, "createAuthMagicLink").mockResolvedValueOnce(tokenA).mockResolvedValueOnce(tokenB);
    vi.spyOn(database, "getAuthMagicLink").mockImplementation(async () => ({ purpose: "identity_link", initiatingUserId: 81, initiatingSessionId: "active-session-81" } as any));
    vi.spyOn(database, "consumeAuthMagicLink").mockImplementation(async () => ({ email: "owner@example.ng", redirectOrigin: "https://nsos.top", purpose: "identity_link" } as any));
    vi.spyOn(database, "linkExternalAuthIdentity").mockResolvedValue(user as any);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "email_link_81" }), { status: 200 })));

    await withAuthRouteServer(async origin => {
      const sessionCookie = "app_session_id=existing-session-token";
      const requestConfirmation = () => requestRoute(origin + "/api/auth/email/link", {
        method: "POST",
        headers: { origin: "https://nsos.top", "content-type": "application/json", cookie: sessionCookie },
        body: JSON.stringify({ email: "owner@example.ng", origin: "https://nsos.top" }),
      });
      const startA = await requestConfirmation();
      const startB = await requestConfirmation();
      const cookieA = getEmailLinkStateCookie(startA.headers["set-cookie"]);
      const cookieB = getEmailLinkStateCookie(startB.headers["set-cookie"]);
      expect(startA.status).toBe(202);
      expect(startB.status).toBe(202);
      expect(cookieA).toBeTruthy();
      expect(cookieB).toBeTruthy();
      const cookieNameA = cookieA!.split("=", 1)[0];
      const cookieNameB = cookieB!.split("=", 1)[0];
      expect(cookieNameA).not.toBe(cookieNameB);

      const callbackA = await requestRoute(origin + "/api/auth/email/verify?token=" + tokenA, { headers: { cookie: sessionCookie + "; " + cookieA } });
      expect(callbackA.status).toBe(302);
      const clearedByA = headerText(callbackA.headers["set-cookie"]);
      expect(clearedByA).toContain(cookieNameA + "=;");
      expect(clearedByA).not.toContain(cookieNameB + "=;");

      const callbackB = await requestRoute(origin + "/api/auth/email/verify?token=" + tokenB, { headers: { cookie: sessionCookie + "; " + cookieB } });
      expect(callbackB.status).toBe(302);
      expect(callbackB.headers.location).toBe("https://nsos.top/app?identityLinked=email");
    });
  });

  it("does not replace a pending email-link cookie when Resend rejects a new confirmation", async () => {
    const user = { id: 81, openId: "legacy-user-81", name: "School Owner", email: "owner@example.ng", loginMethod: "legacy", role: "user", sessionId: "active-session-81" };
    vi.spyOn(sdk, "authenticateRequest").mockResolvedValue(user as any);
    vi.spyOn(database, "createAuthMagicLink").mockResolvedValue("r".repeat(43));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ error: "provider unavailable" }), { status: 503 })));

    await withAuthRouteServer(async origin => {
      const response = await requestRoute(origin + "/api/auth/email/link", {
        method: "POST",
        headers: { origin: "https://nsos.top", "content-type": "application/json", cookie: "app_session_id=existing-session-token" },
        body: JSON.stringify({ email: "owner@example.ng", origin: "https://nsos.top" }),
      });
      expect(response.status).toBe(503);
      expect(headerText(response.headers["set-cookie"])).not.toContain("__Host-email_identity_link_");
    });
  });

  it("does not consume an account-link token when an email scanner opens it without the initiating browser cookie", async () => {
    const getLink = vi.spyOn(database, "getAuthMagicLink").mockResolvedValue({ purpose: "identity_link", initiatingUserId: 81, initiatingSessionId: "active-session-81" } as any);
    const consumeLink = vi.spyOn(database, "consumeAuthMagicLink");
    await withAuthRouteServer(async origin => {
      const response = await requestRoute(origin + "/api/auth/email/verify?token=" + "s".repeat(43));
      expect(response.status).toBe(403);
      expect(response.body).toContain("same browser and account session");
      expect(getLink).toHaveBeenCalledOnce();
      expect(consumeLink).not.toHaveBeenCalled();
    });
  });

  it("rejects an expired passwordless-email link without consuming it or creating a session", async () => {
    // getAuthMagicLink only returns unused, unexpired rows, so an expired
    // token resolves to null at the route boundary.
    vi.spyOn(database, "getAuthMagicLink").mockResolvedValue(null);
    const consumeLink = vi.spyOn(database, "consumeAuthMagicLink");
    const createSession = vi.spyOn(database, "createUserSession");
    await withAuthRouteServer(async origin => {
      const response = await requestRoute(`${origin}/api/auth/email/verify?token=${"e".repeat(43)}`);
      expect(response.status).toBe(400);
      expect(response.body).toContain("invalid, expired, or already used");
      expect(headerText(response.headers["set-cookie"])).not.toContain("app_session_id=");
      expect(consumeLink).not.toHaveBeenCalled();
      expect(createSession).not.toHaveBeenCalled();
    });
  });

  it("creates a session only once for a successfully consumed passwordless-email link", async () => {
    vi.spyOn(database, "getAuthMagicLink").mockResolvedValue({ purpose: "signin", initiatingUserId: null, initiatingSessionId: null } as any);
    const consumeLink = vi.spyOn(database, "consumeAuthMagicLink").mockResolvedValue({ email: "parent@example.ng", redirectOrigin: "https://nsos-system-uhkdscaf.manus.space", purpose: "signin" } as any);
    vi.spyOn(database, "resolveExternalAuthIdentity").mockResolvedValue({ id: 123, openId: "external:email:123", name: "Parent", email: "parent@example.ng" } as any);
    const acceptStaffInvitations = vi.spyOn(database, "acceptCopilotSetupAgentStaffInvitationsForVerifiedEmail").mockResolvedValue({ acceptedCount: 0 });
    const acceptGuardianInvitations = vi.spyOn(database, "acceptGuardianPortalInvitationsForVerifiedEmail").mockResolvedValue({ acceptedCount: 0 });
    const createSession = vi.spyOn(database, "createUserSession").mockResolvedValue("test-session-id");
    await withAuthRouteServer(async origin => {
      const first = await requestRoute(`${origin}/api/auth/email/verify?token=${"a".repeat(43)}`);
      expect(first.status).toBe(302);
      expect(first.headers.location).toBe("https://nsos-system-uhkdscaf.manus.space/app");
      expect(headerText(first.headers["set-cookie"])).toContain("app_session_id=");
      expect(acceptStaffInvitations).toHaveBeenCalledWith({ email: "parent@example.ng", userId: 123 });
      expect(acceptGuardianInvitations).toHaveBeenCalledWith({ email: "parent@example.ng", userId: 123 });
      consumeLink.mockRejectedValueOnce(new Error("used"));
      const repeated = await requestRoute(`${origin}/api/auth/email/verify?token=${"a".repeat(43)}`);
      expect(repeated.status).toBe(400);
      expect(repeated.body).toContain("invalid, expired, or already used");
      expect(createSession).toHaveBeenCalledTimes(1);
    });
  });
});
