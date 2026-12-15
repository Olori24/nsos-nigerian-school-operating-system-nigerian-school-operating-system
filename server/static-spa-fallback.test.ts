import express from "express";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { registerStagingRapidfileDiagnostic } from "./_core/stagingRapidfileDiagnostic";
import { serveStatic } from "./_core/static";
import { isEnzonicStagingHost } from "../client/src/lib/hostRouting";

// Regression: /healthz/rapidfile must be JSON, never the SPA shell, and
// unknown API/diagnostic paths must 404 as JSON instead of index.html 200.
describe("SPA fallback route precedence", () => {
  let server: ReturnType<express.Express["listen"]>;
  let base = "";
  let distDir = "";
  const originalCwd = process.cwd();
  const originalFlag = process.env.NSOS_STAGING_DIAGNOSTIC;
  const originalKey = process.env.RAPIDFILE_SECRET_KEY;

  beforeAll(async () => {
    distDir = fs.mkdtempSync(path.join(os.tmpdir(), "nsos-static-"));
    fs.mkdirSync(path.join(distDir, "dist", "public"), { recursive: true });
    fs.writeFileSync(path.join(distDir, "dist", "public", "index.html"), "<html>SPA SHELL</html>");
    process.chdir(distDir);
    process.env.NSOS_STAGING_DIAGNOSTIC = "1";
    delete process.env.RAPIDFILE_SECRET_KEY;
    const app = express();
    registerStagingRapidfileDiagnostic(app);
    serveStatic(app);
    await new Promise<void>(resolve => { server = app.listen(0, resolve); });
    const address = server.address() as { port: number };
    base = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await new Promise<void>(resolve => server.close(() => resolve()));
    process.chdir(originalCwd);
    if (originalFlag === undefined) delete process.env.NSOS_STAGING_DIAGNOSTIC; else process.env.NSOS_STAGING_DIAGNOSTIC = originalFlag;
    if (originalKey === undefined) delete process.env.RAPIDFILE_SECRET_KEY; else process.env.RAPIDFILE_SECRET_KEY = originalKey;
    fs.rmSync(distDir, { recursive: true, force: true });
  });

  it("serves the Rapidfile diagnostic as JSON (safe 503 without a key), not SPA HTML", async () => {
    const res = await fetch(`${base}/healthz/rapidfile`);
    expect(res.status).toBe(503);
    expect(res.headers.get("content-type")).toContain("application/json");
    const body = await res.json();
    expect(body.status).toBe("error");
    expect(body.checks.configured).toBe(false);
  });

  it.each(["/healthz/unknown", "/api/unknown", "/file-storage/missing", "/manus-storage/missing"])(
    "returns JSON 404 for unknown non-SPA path %s", async (route) => {
      const res = await fetch(`${base}${route}`);
      expect(res.status).toBe(404);
      expect(res.headers.get("content-type")).toContain("application/json");
      expect(await res.json()).toEqual({ status: "unavailable" });
    },
  );

  it("still serves the SPA shell for client routes", async () => {
    const res = await fetch(`${base}/school/NSOSSTAGING`);
    expect(res.status).toBe(200);
    // Filesystem-backed fallback is rate-limited (CodeQL js/missing-rate-limiting).
    expect(res.headers.get("ratelimit-limit")).toBe("3000");
    expect(await res.text()).toContain("SPA SHELL");
  });

  it("published school footer carries Enzonic staging attribution via the shared host helper", () => {
    const source = fs.readFileSync(path.resolve(originalCwd, "client/src/pages/SchoolWebsite.tsx"), "utf8");
    expect(source).toContain("isEnzonicStagingHost(window.location.hostname)");
    expect(source).toContain("Staging hosted on");
    expect(source).toContain("(Powered by Enzonic)");
    expect(isEnzonicStagingHost("nsosstaging.enzonic.dev")).toBe(true);
    expect(isEnzonicStagingHost("NSOSSTAGING.ENZONIC.DEV.")).toBe(true);
    expect(isEnzonicStagingHost("school.example.ng")).toBe(false);
    expect(isEnzonicStagingHost("notenzonic.dev")).toBe(false);
  });
});
