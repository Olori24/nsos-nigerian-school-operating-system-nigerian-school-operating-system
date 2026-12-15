import type { Request, RequestHandler, Response } from "express";
import { consumeSharedRateLimit } from "./db";

type HeaderMap = Record<string, string>;

export function buildContentSecurityPolicy(isProduction: boolean) {
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "frame-src 'none'",
    "form-action 'self'",
    "manifest-src 'self'",
    "script-src 'self' https:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "img-src 'self' data: https:",
    "font-src 'self' data: https://fonts.gstatic.com",
    `connect-src 'self' https: wss:${isProduction ? "" : " ws:"}`,
    ...(isProduction ? ["upgrade-insecure-requests"] : []),
  ].join("; ");
}

export function getSecurityHeaders(isProduction: boolean): HeaderMap {
  const headers: HeaderMap = {
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-origin",
    [isProduction ? "Content-Security-Policy" : "Content-Security-Policy-Report-Only"]: buildContentSecurityPolicy(isProduction),
    "Permissions-Policy": "camera=(), geolocation=(), microphone=(), payment=(), usb=()",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-Permitted-Cross-Domain-Policies": "none",
  };
  if (isProduction) headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
  return headers;
}

export function applySecurityHeaders(res: Pick<Response, "set">, isProduction: boolean) {
  res.set(getSecurityHeaders(isProduction));
}

export function securityHeadersMiddleware(isProduction: boolean): RequestHandler {
  return (_req, res, next) => {
    applySecurityHeaders(res, isProduction);
    next();
  };
}

export function getRequestClientKey(req: Pick<Request, "headers" | "ip">) {
  return req.ip || "unknown";
}

const safeRateLimitDatabaseCodes = new Set([
  "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EHOSTUNREACH",
  "ENOTFOUND", "EAI_AGAIN", "ER_ACCESS_DENIED_ERROR",
  "ER_BAD_DB_ERROR", "ER_NO_SUCH_TABLE", "PROTOCOL_CONNECTION_LOST",
  "HANDSHAKE_SSL_ERROR", "CERT_HAS_EXPIRED", "DEPTH_ZERO_SELF_SIGNED_CERT",
]);

function getSafeRateLimitDatabaseErrorCode(error: unknown): string {
  const queue: unknown[] = [error];
  const visited = new Set<object>();
  for (let depth = 0; depth < 12 && queue.length; depth++) {
    const current = queue.shift();
    if (!current || typeof current !== "object" || visited.has(current)) continue;
    visited.add(current);
    const item = current as Record<string, unknown>;
    if (typeof item.code === "string" && safeRateLimitDatabaseCodes.has(item.code)) return item.code;
    if (typeof item.message === "string") {
      const message = item.message.toLowerCase();
      if (/doesn't exist|does not exist|no such table/.test(message)) return "ER_NO_SUCH_TABLE";
      if (/unknown database|database .* does not exist/.test(message)) return "ER_BAD_DB_ERROR";
      if (/access denied|authentication failed|invalid password/.test(message)) return "ER_ACCESS_DENIED_ERROR";
      if (/certificate|tls|ssl|handshake/.test(message)) return "TLS_OR_CERTIFICATE_FAILURE";
      if (/connection refused/.test(message)) return "ECONNREFUSED";
      if (/connection reset|socket hang up/.test(message)) return "ECONNRESET";
      if (/timed out|timeout/.test(message)) return "ETIMEDOUT";
      if (/getaddrinfo.*(not found|temporary)/.test(message)) return "ENOTFOUND";
      if (/application secret.*configured/.test(message)) return "APP_SECRET_NOT_CONFIGURED";
    }
    for (const key of ["cause", "originalError", "driverError", "parent", "error", "original", "sqlError"]) {
      const nested = item[key];
      if (nested && typeof nested === "object") queue.push(nested);
    }
    if (Array.isArray(item.errors)) queue.push(...item.errors.slice(0, 5));
  }
  return "UNKNOWN";
}

export function createRateLimitMiddleware(input: { namespace: string; limit: number; windowMs: number; routeKey?: string; matcher?: (requestPath: string) => boolean; consume?: typeof consumeSharedRateLimit }): RequestHandler {
  const consume = input.consume ?? consumeSharedRateLimit;
  return async (req, res, next) => {
    const requestPath = `${req.baseUrl}${req.path}`;
    if (input.matcher && !input.matcher(req.originalUrl)) return next();
    try {
      const decision = await consume({ namespace: input.namespace, route: input.routeKey ?? requestPath, clientKey: getRequestClientKey(req), limit: input.limit, windowMs: input.windowMs });
      if (decision.allowed) return next();
      res.set({ "Cache-Control": "no-store", "Retry-After": String(decision.retryAfterSeconds) });
      return res.status(429).json({ error: "Too many requests. Please wait and try again." });
    } catch (error) {
      const failure = error as { name?: unknown };
      console.error("[NSOS request protection] rate-limit storage failed", {
        errorName: typeof failure?.name === "string" ? failure.name : "UnknownError",
        errorCode: getSafeRateLimitDatabaseErrorCode(error),
      });
      return res.status(503).json({ error: "Request protection is temporarily unavailable. Please retry shortly." });
    }
  };
}

export function isTrustedMutationOrigin(origin: string | undefined, protocol: string, host: string | undefined) {
  if (!origin || !host) return false;
  return origin === protocol + "://" + host;
}

export function requireSameOriginForMutations(): RequestHandler {
  return (req, res, next) => {
    if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
    const forwardedProtocol = req.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProtocol || req.protocol || "https";
    const host = req.get("x-forwarded-host") || req.get("host");
    if (isTrustedMutationOrigin(req.get("origin") ?? undefined, protocol, host)) return next();
    res.status(403).json({ error: "Cross-site mutation requests are not allowed." });
  };
}
