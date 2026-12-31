import express, { type Express } from "express";
import { rateLimit as expressRateLimit } from "express-rate-limit";
import fs from "node:fs";
import path from "node:path";

export function serveStatic(app: Express) {
  // Bundled server lives in dist/ next to dist/public; in dev (tsx) this
  // file is server/_core/, so dist/public is two levels up. cwd fallback
  // keeps the previous behaviour when run from the project root.
  const candidates = [
    path.resolve(import.meta.dirname, "public"),
    path.resolve(process.cwd(), "dist", "public"),
    path.resolve(import.meta.dirname, "..", "..", "dist", "public"),
  ];
  const distPath = candidates.find(candidate => fs.existsSync(candidate)) ?? candidates[1];
  if (!fs.existsSync(distPath)) {
    console.error(`NSOS static build directory is missing: ${distPath}`);
  }

  app.use(express.static(distPath, {
    setHeaders: (res, filePath) => {
      if (path.basename(filePath) === "sw.js" || path.basename(filePath) === "index.html") {
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
      } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        // Vite emits content-hashed filenames under assets/: safe to cache hard.
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      }
    },
  }));

  // Process-local cap on the filesystem-backed SPA fallback (CodeQL
  // js/missing-rate-limiting). Deliberately generous: a whole school may
  // share one NAT address, and static assets above are not counted here.
  app.use("*", expressRateLimit({ windowMs: 15 * 60_000, limit: 3_000, standardHeaders: true, legacyHeaders: false }), (req, res, next) => {
    // API/diagnostic/storage paths must never fall through to the SPA shell:
    // a missing route there is a JSON 404, not index.html with HTTP 200.
    // (Live staging once served the SPA for /healthz/rapidfile while an older
    // deployment was still rolling out; this keeps that failure mode honest.)
    const requestPath = (req.originalUrl || req.url).split("?", 1)[0] || ""; // wildcard mount strips req.path
    if (
      requestPath === "/healthz" || requestPath.startsWith("/healthz/") ||
      requestPath === "/api" || requestPath.startsWith("/api/") ||
      requestPath.startsWith("/file-storage/") ||
      requestPath.startsWith("/manus-storage/")
    ) {
      res.set("Cache-Control", "no-store").status(404).json({ status: "unavailable" });
      return;
    }
    const knownRoute =
      ["/", "/app", "/admin", "/start", "/privacy", "/terms", "/contact", "/support", "/404"].includes(requestPath) ||
      requestPath.startsWith("/school/") ||
      requestPath.startsWith("/apply/");
    if (!knownRoute) res.status(404);
    res.sendFile(path.resolve(distPath, "index.html"), error => {
      if (error) next(error);
    });
  });
}
