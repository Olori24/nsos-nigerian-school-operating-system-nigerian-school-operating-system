import { createConnection } from "mysql2/promise";
import { rateLimit as expressRateLimit } from "express-rate-limit";
import type { Express, Request, Response } from "express";
import { databaseConnectionOptions } from "../db/connectionOptions";

let lastDiagnosticAt = 0;

/**
 * The diagnostic is available on Vercel previews and on any deployment where
 * an operator explicitly opts in with NSOS_STAGING_DIAGNOSTIC=1 (the Enzonic
 * staging project). It is never enabled by default in production.
 */
export function isStagingDatabaseDiagnosticEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return env.VERCEL_ENV === "preview" || env.NSOS_STAGING_DIAGNOSTIC === "1";
}

export function registerStagingDatabaseDiagnostic(app: Express) {
  app.get("/healthz/db", expressRateLimit({ windowMs: 10 * 60_000, limit: 6, standardHeaders: true, legacyHeaders: false }), async (_req: Request, res: Response) => {
    res.set("Cache-Control", "no-store");
    if (!isStagingDatabaseDiagnosticEnabled()) {
      return res.status(404).json({ status: "unavailable" });
    }
    const now = Date.now();
    if (now - lastDiagnosticAt < 10_000) {
      return res.status(429).json({ status: "rate_limited" });
    }
    lastDiagnosticAt = now;
    let connection: Awaited<ReturnType<typeof createConnection>> | undefined;
    let phase = "read_environment";
    let urlShape: Record<string, unknown> | undefined;
    try {
      const uri = process.env.DATABASE_URL;
      if (!uri) throw new Error("database_not_configured");
      phase = "inspect_database_url";
      urlShape = {
        length: uri.length,
        startsWithMysqlScheme: uri.startsWith("mysql://"),
        schemePresent: /^[a-z][a-z0-9+.-]*:/i.test(uri),
        containsWhitespace: /\s/.test(uri),
        startsWithQuote: /^['"`]/.test(uri),
        endsWithQuote: /['"`]$/.test(uri),
        containsPlaceholder: /<|>|\$\{|YOUR_|REPLACE_ME/i.test(uri),
      };
      phase = "parse_database_url";
      const parsed = new URL(uri);
      if (parsed.protocol !== "mysql:") throw new Error("database_url_protocol_invalid");
      phase = "connect";
      // Same connection options (incl. verified TLS for remote hosts) as
      // the application pool and the staging migration runner.
      connection = await createConnection({
        ...databaseConnectionOptions(uri),
        connectTimeout: 10000,
      });
      phase = "query";
      await connection.query("SELECT 1");
      return res.status(200).json({ status: "ok", database: "reachable", check: "SELECT 1" });
    } catch (error) {
      const details = error as { code?: unknown; errno?: unknown; sqlState?: unknown; name?: unknown };
      const code = typeof details.code === "string" ? details.code : "UNKNOWN";
      console.error("NSOS staging database diagnostic failed", {
        phase,
        name: typeof details.name === "string" ? details.name : "Error",
        code,
        errno: typeof details.errno === "number" ? details.errno : undefined,
        sqlState: typeof details.sqlState === "string" ? details.sqlState : undefined,
        urlShape,
      });
      return res.status(503).json({ status: "error", database: "unreachable", phase, code, ...(phase === "parse_database_url" ? { urlShape } : {}) });
    } finally {
      await connection?.end().catch(() => undefined);
    }
  });
}
