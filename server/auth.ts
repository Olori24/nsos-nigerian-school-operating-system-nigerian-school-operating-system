import { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
import { parse as parseCookieHeader } from "cookie";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { rateLimit as expressRateLimit } from "express-rate-limit";
import type { Express, Request, Response } from "express";
import * as db from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { ENV } from "./_core/env";
import { sdk } from "./_core/sdk";
import { writeOperationalEvent } from "./observability";
import { createRateLimitMiddleware } from "./security";

const GOOGLE_STATE_COOKIE = "__Host-google_oauth_state";
const GOOGLE_SIGNIN_NOTICE_COOKIE = "__Host-google_signin_notice";
const STATE_TTL_MS = 10 * 60_000;
const MAGIC_LINK_TTL_LABEL = "15 minutes";
const EXTERNAL_AUTH_PROVIDER_TIMEOUT_MS = 10_000;


const EMAIL_LINK_STATE_COOKIE_PREFIX = "__Host-email_identity_link_";

type EmailIdentityLinkState = { tokenHash: string; userId: number; sessionId: string; expiresAt: number };

function emailIdentityLinkStateCookieName(token: string) {
  const tokenHash = createHash("sha256").update(token).digest("hex");
  return EMAIL_LINK_STATE_COOKIE_PREFIX + tokenHash;
}

function signEmailIdentityLinkState(payload: EmailIdentityLinkState) {
  if (!ENV.cookieSecret) throw new Error("Session signing is not configured.");
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = createHmac("sha256", ENV.cookieSecret).update(encoded).digest("base64url");
  return encoded + "." + signature;
}

function readEmailIdentityLinkState(req: Request, token: string): EmailIdentityLinkState | undefined {
  const raw = parseCookieHeader(req.headers.cookie ?? "")[emailIdentityLinkStateCookieName(token)];
  if (!raw || !ENV.cookieSecret) return undefined;
  const parts = raw.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return undefined;
  const expected = createHmac("sha256", ENV.cookieSecret).update(parts[0]).digest();
  const actual = Buffer.from(parts[1], "base64url");
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return undefined;
  try {
    const payload = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8")) as Partial<EmailIdentityLinkState>;
    const tokenHash = createHash("sha256").update(token).digest("hex");
    if (payload.tokenHash !== tokenHash || !Number.isSafeInteger(payload.userId) || typeof payload.sessionId !== "string" || !payload.sessionId || typeof payload.expiresAt !== "number" || payload.expiresAt <= Date.now()) return undefined;
    return payload as EmailIdentityLinkState;
  } catch { return undefined; }
}

function clearEmailIdentityLinkState(res: Response, token: string) {
  res.clearCookie(emailIdentityLinkStateCookieName(token), { path: "/", secure: true, sameSite: "lax", httpOnly: true });
}

function getStringQuery(req: Request, key: string) {
  const value = req.query[key];
  return typeof value === "string" ? value : undefined;
}

function validOrigin(value: unknown) {
  if (typeof value !== "string" || value.length > 512) return undefined;
  try {
    const url = new URL(value);
    if (url.origin !== value || !["https:", "http:"].includes(url.protocol)) return undefined;
    if (url.protocol === "http:" && !["localhost", "127.0.0.1"].includes(url.hostname)) return undefined;
    // Allowlist only: an attacker-supplied origin would receive magic-link
    // tokens in its server logs (account takeover via invitation email).
    const host = url.hostname.toLowerCase();
    const allowed = host === "localhost" || host === "127.0.0.1" || host === "nsos.top" || host.endsWith(".nsos.top") || host === "nsos.enzonic.dev" || host === "nsosstaging.enzonic.dev";
    if (!allowed) return undefined;
    return url.origin;
  } catch {
    return undefined;
  }
}

export function postSignInPath(origin: string) {
  const hostname = new URL(origin).hostname;
  const isPlatformHost = hostname === "localhost" || hostname === "127.0.0.1" || hostname === "nsos.top" || hostname === "www.nsos.top" || hostname === "nsos.enzonic.dev" || hostname === "nsosstaging.enzonic.dev" || hostname.endsWith(".manus.space") || hostname.endsWith(".manus.computer");
  return isPlatformHost ? "/app" : "/";
}

function validMagicLinkToken(value: string) {
  return /^[A-Za-z0-9_-]{43}$/.test(value);
}

function normaliseAuthSender(value: string) {
  const sender = value.trim();
  if (!sender || /[\r\n]/.test(sender)) throw new Error("The passwordless-email sender is not configured safely.");
  const emailMatch = sender.match(/^(?:[^<>\r\n]+\s+<)?([^<>\s@]+@[^<>\s@]+\.[^<>\s@]+)>?$/);
  if (!emailMatch) throw new Error("The passwordless-email sender is not configured safely.");
  db.normaliseAuthEmail(emailMatch[1]);
  return sender;
}

function matchesState(expected: string | undefined, actual: string | undefined) {
  if (!expected || !actual || expected.length !== actual.length) return false;
  return timingSafeEqual(Buffer.from(expected), Buffer.from(actual));
}

type GoogleLoginState = { state: string; origin: string; intent: "signin" | "link"; userId?: number; sessionId?: string };

function readGoogleLoginState(req: Request): GoogleLoginState | undefined {
  const raw = parseCookieHeader(req.headers.cookie ?? "")[GOOGLE_STATE_COOKIE];
  if (!raw) return undefined;
  try {
    const parsed = JSON.parse(raw) as { state?: unknown; origin?: unknown; intent?: unknown; userId?: unknown; sessionId?: unknown };
    const origin = validOrigin(parsed.origin);
    if (typeof parsed.state !== "string" || !origin) return undefined;
    if (parsed.intent === "link") {
      if (!Number.isSafeInteger(parsed.userId) || typeof parsed.sessionId !== "string" || !parsed.sessionId) return undefined;
      return { state: parsed.state, origin, intent: "link", userId: parsed.userId as number, sessionId: parsed.sessionId };
    }
    return { state: parsed.state, origin, intent: "signin" };
  } catch {
    return undefined;
  }
}

function clearGoogleStateCookie(req: Request, res: Response) {
  res.clearCookie(GOOGLE_STATE_COOKIE, { path: "/", secure: true, sameSite: "lax", httpOnly: true });
}

function setGoogleSignInNotice(res: Response) {
  res.cookie(GOOGLE_SIGNIN_NOTICE_COOKIE, "google_success", { path: "/", secure: true, sameSite: "lax", httpOnly: false, maxAge: 60_000 });
}

async function createSession(req: Request, res: Response, user: { id: number; openId: string; name: string | null; email: string | null; loginMethod: string | null }, fallbackName: string) {
  const expiresAt = new Date(Date.now() + ONE_YEAR_MS);
  const sessionId = await db.createUserSession({ userId: user.id, source: user.loginMethod ?? "external", userAgent: req.get("user-agent") ?? undefined, expiresAt });
  const sessionToken = await sdk.createSessionToken(user.openId, { name: user.name?.trim() || fallbackName, sessionId, expiresInMs: ONE_YEAR_MS });
  res.cookie(COOKIE_NAME, sessionToken, { ...getSessionCookieOptions(req), maxAge: ONE_YEAR_MS });
}

export class ResendDeliveryError extends Error {
  readonly status: number;
  readonly providerErrorName: string;
  constructor(status: number, payload: Record<string, unknown>) {
    super(`Resend rejected email delivery with status ${status}`);
    this.name = "ResendDeliveryError";
    this.status = status;
    const name = typeof payload.name === "string" ? payload.name : "";
    this.providerErrorName = /^[A-Za-z0-9_.-]{1,64}$/.test(name) ? name : "unknown";
  }
}

function requireResendConfig() {
  if (!ENV.resendApiKey.trim()) throw new Error("RESEND_API_KEY is not configured.");
  if (!ENV.authEmailFrom.trim()) throw new Error("AUTH_EMAIL_FROM is not configured.");
}

async function sendMagicLinkEmail(input: { email: string; link: string; subject?: string; text?: string; html?: string }) {
  requireResendConfig();
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${ENV.resendApiKey}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(EXTERNAL_AUTH_PROVIDER_TIMEOUT_MS),
    body: JSON.stringify({
      from: normaliseAuthSender(ENV.authEmailFrom),
      reply_to: ENV.supportEmail,
      to: input.email,
      subject: input.subject ?? "Your NSOS sign-in link",
      text: input.text ?? `Use this secure NSOS sign-in link within ${MAGIC_LINK_TTL_LABEL}: ${input.link}`,
      html: input.html ?? `<p>Use this secure NSOS sign-in link within ${MAGIC_LINK_TTL_LABEL}.</p><p><a href="${input.link}">Sign in to NSOS</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
    }),
  });
  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  if (!response.ok) throw new ResendDeliveryError(response.status, payload);
  return typeof payload.id === "string" ? payload.id.slice(0, 255) : undefined;
}

export async function sendAdmissionLetterEmail(input: { email: string; subject: string; text: string; html: string }) {
  requireResendConfig();
  const email = db.normaliseAuthEmail(input.email);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${ENV.resendApiKey}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(EXTERNAL_AUTH_PROVIDER_TIMEOUT_MS),
    body: JSON.stringify({ from: normaliseAuthSender(ENV.authEmailFrom), reply_to: ENV.supportEmail, to: email, subject: input.subject.slice(0, 255), text: input.text, html: input.html }),
  });
  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  if (!response.ok) throw new ResendDeliveryError(response.status, payload);
  return typeof payload.id === "string" ? payload.id.slice(0, 255) : undefined;
}

export async function sendStaffSetupInvitationEmail(input: { email: string; schoolName: string; role: "admin" | "staff" | "teacher" | "finance"; jobTitle: string; origin: string }) {
  const origin = validOrigin(input.origin);
  if (!origin) throw new Error("Use a valid NSOS application address before sending the invitation.");
  const email = db.normaliseAuthEmail(input.email);
  const token = await db.createAuthMagicLink({ email, redirectOrigin: origin });
  const link = `${origin}/api/auth/email/verify?token=${encodeURIComponent(token)}`;
  const schoolName = input.schoolName.replace(/[<>]/g, "").trim().slice(0, 255);
  const jobTitle = input.jobTitle.replace(/[<>]/g, "").trim().slice(0, 120);
  const roleLabel = input.role === "admin" ? "administrator" : input.role;
  await sendMagicLinkEmail({ email, link, subject: `You are invited to ${schoolName} on NSOS`, text: `${schoolName} invited you to join NSOS as ${roleLabel} (${jobTitle}). Use this secure link within ${MAGIC_LINK_TTL_LABEL}: ${link}`, html: `<p>${schoolName} invited you to join NSOS as <strong>${roleLabel}</strong> (${jobTitle}).</p><p><a href="${link}">Accept invitation and sign in</a></p><p>This link expires in ${MAGIC_LINK_TTL_LABEL}. If you were not expecting this invitation, you can safely ignore this email.</p>` });
}

export async function sendGuardianPortalInvitationEmail(input: { email: string; schoolName: string; guardianName: string; origin: string }) {
  const origin = validOrigin(input.origin);
  if (!origin) throw new Error("Use a valid NSOS application address before sending the guardian portal invitation.");
  const email = db.normaliseAuthEmail(input.email);
  const token = await db.createAuthMagicLink({ email, redirectOrigin: origin });
  const link = `${origin}/api/auth/email/verify?token=${encodeURIComponent(token)}`;
  const schoolName = input.schoolName.replace(/[<>]/g, "").trim().slice(0, 255);
  const guardianName = input.guardianName.replace(/[<>]/g, "").trim().slice(0, 255);
  await sendMagicLinkEmail({ email, link, subject: `Your ${schoolName} family portal invitation`, text: `Hello ${guardianName}, ${schoolName} has invited you to access the NSOS family portal. Use this secure link within ${MAGIC_LINK_TTL_LABEL}: ${link}`, html: `<p>Hello ${guardianName},</p><p>${schoolName} has invited you to access the NSOS family portal.</p><p><a href="${link}">Access family portal</a></p><p>This secure sign-in link expires in ${MAGIC_LINK_TTL_LABEL}. If you were not expecting this invitation, you can safely ignore this email.</p>` });
}

async function startGoogleAuthorization(req: Request, res: Response, intent: "signin" | "link") {
  const origin = validOrigin(getStringQuery(req, "origin"));
  if (!origin) return res.status(400).json({ error: "A valid application origin is required." });
  if (!ENV.googleClientId || !ENV.googleClientSecret) return res.status(503).json({ error: "Google sign-in is not configured." });

  let userId: number | undefined;
  let sessionId: string | undefined;
  if (intent === "link") {
    try {
      const user = await sdk.authenticateRequest(req);
      if (!user.email || !user.sessionId) return res.status(409).json({ error: "Sign in to the existing NSOS account before linking Google." });
      userId = user.id;
      sessionId = user.sessionId;
    } catch {
      return res.status(401).json({ error: "Sign in to the existing NSOS account before linking Google." });
    }
  }

  const state = randomBytes(32).toString("base64url");
  res.cookie(GOOGLE_STATE_COOKIE, JSON.stringify({ state, origin, intent, userId, sessionId }), { path: "/", httpOnly: true, secure: true, sameSite: "lax", maxAge: STATE_TTL_MS });
  const redirectUri = `${origin}/api/auth/google/callback`;
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({ client_id: ENV.googleClientId, redirect_uri: redirectUri, response_type: "code", scope: "openid email profile", state, prompt: "select_account" }).toString();
  return res.redirect(302, url.toString());
}

export function registerGoogleAuthRoutes(app: Express, rateLimit = createRateLimitMiddleware) {
  app.get("/api/auth/google/start", rateLimit({ namespace: "google-signin-start", limit: 10, windowMs: 10 * 60_000 }), expressRateLimit({ windowMs: 15 * 60_000, limit: 1_000, standardHeaders: true, legacyHeaders: false }), (req: Request, res: Response) => {
    void startGoogleAuthorization(req, res, "signin");
  });
  app.get("/api/auth/google/link/start", rateLimit({ namespace: "google-account-link", limit: 5, windowMs: 10 * 60_000 }), expressRateLimit({ windowMs: 15 * 60_000, limit: 1_000, standardHeaders: true, legacyHeaders: false }), (req: Request, res: Response) => {
    void startGoogleAuthorization(req, res, "link");
  });

  app.get("/api/auth/google/callback", rateLimit({ namespace: "google-signin-callback", limit: 20, windowMs: 10 * 60_000 }), expressRateLimit({ windowMs: 15 * 60_000, limit: 1_000, standardHeaders: true, legacyHeaders: false }), async (req: Request, res: Response) => {
    const code = getStringQuery(req, "code");
    const state = getStringQuery(req, "state");
    const loginState = readGoogleLoginState(req);
    clearGoogleStateCookie(req, res);
    if (!code || !loginState || !matchesState(loginState.state, state)) return res.status(403).json({ error: "Google sign-in could not be verified. Please start again." });

    try {
      const redirectUri = `${loginState.origin}/api/auth/google/callback`;
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        signal: AbortSignal.timeout(EXTERNAL_AUTH_PROVIDER_TIMEOUT_MS),
        body: new URLSearchParams({ code, client_id: ENV.googleClientId, client_secret: ENV.googleClientSecret, redirect_uri: redirectUri, grant_type: "authorization_code" }),
      });
      const tokenPayload = await tokenResponse.json().catch(() => ({})) as { access_token?: unknown };
      if (!tokenResponse.ok || typeof tokenPayload.access_token !== "string") throw new Error("Google token exchange failed.");
      const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: { Authorization: `Bearer ${tokenPayload.access_token}` }, signal: AbortSignal.timeout(EXTERNAL_AUTH_PROVIDER_TIMEOUT_MS) });
      const profile = await profileResponse.json().catch(() => ({})) as { sub?: unknown; email?: unknown; email_verified?: unknown; name?: unknown; picture?: unknown };
      if (!profileResponse.ok || typeof profile.sub !== "string" || typeof profile.email !== "string" || profile.email_verified !== true) throw new Error("Google account does not provide a verified email address.");

      if (loginState.intent === "link") {
        let currentUser;
        try {
          currentUser = await sdk.authenticateRequest(req);
        } catch {
          return res.status(401).json({ error: "Your NSOS session expired. Sign in again and restart account linking." });
        }
        if (currentUser.id !== loginState.userId || currentUser.sessionId !== loginState.sessionId) {
          return res.status(403).json({ error: "The account session changed during linking. Sign in again and restart." });
        }
        await db.linkExternalAuthIdentity({ userId: currentUser.id, provider: "google", providerSubject: profile.sub, email: profile.email });
        return res.redirect(302, `${loginState.origin}/app?identityLinked=google`);
      }

      const user = await db.resolveExternalAuthIdentity({ provider: "google", providerSubject: profile.sub, email: profile.email, name: typeof profile.name === "string" ? profile.name : null, avatarUrl: typeof profile.picture === "string" ? profile.picture : null });
      await createSession(req, res, user, profile.email);
      setGoogleSignInNotice(res);
      res.redirect(302, `${loginState.origin}${postSignInPath(loginState.origin)}`);
    } catch (error) {
      if (error instanceof Error && error.message.includes("verified provider email must match")) {
        return res.status(409).json({ error: "The Google account you selected does not match the email address on your NSOS account. Restart account linking and choose the Google account with the matching email." });
      }
      if (error instanceof Error && error.message.includes("explicit identity linking")) {
        return res.status(409).json({ error: "An existing NSOS account uses this verified email. Sign in to that account with its current sign-in method, then link Google from Account security." });
      }
      writeOperationalEvent("warn", "auth_google_callback_failed", { category: "provider_or_identity_failure" });
      res.status(502).json({ error: "Google sign-in or account linking could not be completed. Please try again." });
    }
  });
}

export function registerEmailAuthRoutes(app: Express, rateLimit = createRateLimitMiddleware) {
  app.post("/api/auth/email/request", rateLimit({ namespace: "email-signin-request", limit: 5, windowMs: 15 * 60_000 }), expressRateLimit({ windowMs: 15 * 60_000, limit: 1_000, standardHeaders: true, legacyHeaders: false }), async (req: Request, res: Response) => {
    const origin = validOrigin(req.body?.origin);
    const headerOrigin = validOrigin(req.get("origin"));
    if (!origin || !headerOrigin || origin !== headerOrigin) return res.status(400).json({ error: "A valid application origin is required." });
    let phase = "validate_email";
    try {
      const email = db.normaliseAuthEmail(req.body?.email ?? "");
      phase = "create_magic_link";
      const token = await db.createAuthMagicLink({ email, redirectOrigin: origin });
      phase = "send_email";
      await sendMagicLinkEmail({ email, link: `${origin}/api/auth/email/verify?token=${encodeURIComponent(token)}` });
      res.status(202).json({ success: true, message: "If this email can receive NSOS sign-in links, one is on its way." });
    } catch (error) {
      if (error instanceof Error && error.message === "Enter a valid email address.") return res.status(400).json({ error: error.message });
      writeOperationalEvent("warn", "auth_passwordless_request_failed", {
        category: error instanceof ResendDeliveryError ? "resend_rejected" : phase === "create_magic_link" ? "magic_link_storage_failure" : "provider_or_configuration_failure",
        phase,
        errorName: error instanceof Error ? error.name : "UnknownError",
        ...(error instanceof ResendDeliveryError ? { providerStatus: error.status, providerErrorName: error.providerErrorName } : {}),
        resendConfigured: Boolean(ENV.resendApiKey.trim()),
        authEmailFromConfigured: Boolean(ENV.authEmailFrom.trim()),
      });
      res.status(503).json({ error: "We could not send a sign-in link right now. Please try again shortly." });
    }
  });

  app.post("/api/auth/email/link", rateLimit({ namespace: "email-identity-link", limit: 3, windowMs: 15 * 60_000 }), expressRateLimit({ windowMs: 15 * 60_000, limit: 1_000, standardHeaders: true, legacyHeaders: false }), async (req: Request, res: Response) => {
    const origin = validOrigin(req.body?.origin);
    const headerOrigin = validOrigin(req.get("origin"));
    if (!origin || !headerOrigin || origin !== headerOrigin) return res.status(400).json({ error: "A valid application origin is required." });
    try {
      const user = await sdk.authenticateRequest(req);
      if (!user.email || !user.sessionId) return res.status(409).json({ error: "Sign in to the existing NSOS account before linking email." });
      const email = db.normaliseAuthEmail(req.body?.email ?? user.email);
      if (email !== db.normaliseAuthEmail(user.email)) return res.status(409).json({ error: "The email address must match the signed-in NSOS account." });
      const token = await db.createAuthMagicLink({ email, redirectOrigin: origin, purpose: "identity_link", initiatingUserId: user.id, initiatingSessionId: user.sessionId });
      const expiresAt = Date.now() + 15 * 60_000;
      const state = signEmailIdentityLinkState({ tokenHash: createHash("sha256").update(token).digest("hex"), userId: user.id, sessionId: user.sessionId, expiresAt });
      const link = origin + "/api/auth/email/verify?token=" + encodeURIComponent(token);
      await sendMagicLinkEmail({ email, link, subject: "Confirm your NSOS account email", text: "Confirm this email address for your existing NSOS account within 15 minutes: " + link, html: "<p>Confirm this email address for your existing NSOS account.</p><p><a href=\"" + link + "\">Confirm email and link account</a></p><p>This link expires in 15 minutes. If you did not request this, ignore this email.</p>" });
      // Replace browser state only after Resend accepts this confirmation.
      res.cookie(emailIdentityLinkStateCookieName(token), state, { path: "/", httpOnly: true, secure: true, sameSite: "lax", maxAge: 15 * 60_000 });
      return res.status(202).json({ success: true, message: "If this address can receive confirmation links, one is on its way." });
    } catch (error) {
      if (error instanceof Error && error.message === "Invalid session cookie") return res.status(401).json({ error: "Sign in to the existing NSOS account before linking email." });
      if (error instanceof Error && error.message === "Enter a valid email address.") return res.status(400).json({ error: error.message });
      writeOperationalEvent("warn", "auth_email_identity_link_request_failed", { category: "provider_or_session_failure" });
      return res.status(503).json({ error: "We could not send an account confirmation link right now. Please try again shortly." });
    }
  });

  app.get("/api/auth/email/verify", rateLimit({ namespace: "email-signin-verify", limit: 20, windowMs: 15 * 60_000 }), expressRateLimit({ windowMs: 15 * 60_000, limit: 1_000, standardHeaders: true, legacyHeaders: false }), async (req: Request, res: Response) => {
    const token = getStringQuery(req, "token");
    if (!token || !validMagicLinkToken(token)) return res.status(400).json({ error: "This sign-in link is invalid or has expired." });
    const linkState = readEmailIdentityLinkState(req, token);
    try {
      // Check purpose and stored account/session binding before consuming the token.
      // Email scanners without the initiating browser cookie cannot burn identity-link tokens.
      const pendingLink = await db.getAuthMagicLink(token);
      if (!pendingLink) throw new Error("This sign-in link is invalid or has expired.");
      const isIdentityLink = pendingLink.purpose === "identity_link";
      if (isIdentityLink && (!linkState || pendingLink.initiatingUserId !== linkState.userId || pendingLink.initiatingSessionId !== linkState.sessionId)) {
        return res.status(403).json({ error: "This account-link confirmation must be completed in the same browser and account session that requested it. Sign in and request a new link." });
      }
      let linkingUser: Awaited<ReturnType<typeof sdk.authenticateRequest>> | undefined;
      if (isIdentityLink && linkState) {
        try {
          linkingUser = await sdk.authenticateRequest(req);
        } catch {
          return res.status(401).json({ error: "Your NSOS session expired. Sign in again and request a new confirmation link." });
        }
        if (linkingUser.id !== linkState.userId || linkingUser.sessionId !== linkState.sessionId || Date.now() > linkState.expiresAt) {
          return res.status(403).json({ error: "Your NSOS account session changed or expired. Sign in and request a new confirmation link." });
        }
      }
      const link = await db.consumeAuthMagicLink(token);
      const origin = validOrigin(link.redirectOrigin);
      if (!origin) throw new Error("The sign-in link does not have a valid destination.");
      if (isIdentityLink && linkState && linkingUser) {
        await db.linkExternalAuthIdentity({ userId: linkingUser.id, provider: "email", providerSubject: link.email, email: link.email });
        clearEmailIdentityLinkState(res, token);
        return res.redirect(302, origin + "/app?identityLinked=email");
      }
      const user = await db.resolveExternalAuthIdentity({ provider: "email", providerSubject: link.email, email: link.email });
      await db.acceptCopilotSetupAgentStaffInvitationsForVerifiedEmail({ email: link.email, userId: user.id });
      await db.acceptGuardianPortalInvitationsForVerifiedEmail({ email: link.email, userId: user.id });
      await createSession(req, res, user, link.email);
      res.redirect(302, `${origin}${postSignInPath(origin)}`);
    } catch (error) {
      if (error instanceof Error && error.message.includes("Existing NSOS accounts require explicit identity linking")) {
        return res.status(409).json({ error: "An NSOS account already exists for this email. Sign in to that account using its existing sign-in method, then open Account Security and select “Confirm account email” to enable email sign-in." });
      }
      writeOperationalEvent("warn", "auth_passwordless_verification_failed", { category: "invalid_or_expired_link" });
      res.status(400).json({ error: "This sign-in link is invalid, expired, or already used." });
    }
  });
}

export const authRoutePolicies = { validOrigin, validMagicLinkToken, matchesState, normaliseAuthSender };
