import express, { type Express } from "express";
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
      if (path.basename(filePath) === "sw.js") {
        res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
      }
    },
  }));

  app.use("*", (req, res, next) => {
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
    res.sendFile(path.resolve(distPath, "index.html"), error => {
      if (error) next(error);
    });
  });
}
