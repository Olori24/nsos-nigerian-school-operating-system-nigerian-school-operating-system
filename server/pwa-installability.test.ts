import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const html = readFileSync(
  new URL("../client/index.html", import.meta.url),
  "utf8"
);
const manifest = readFileSync(
  new URL("../client/public/manifest.webmanifest", import.meta.url),
  "utf8"
);
const worker = readFileSync(
  new URL("../client/public/sw.js", import.meta.url),
  "utf8"
);
const bootstrap = readFileSync(
  new URL("../client/src/main.tsx", import.meta.url),
  "utf8"
);
const prompt = readFileSync(
  new URL("../client/src/components/InstallNSOSPrompt.tsx", import.meta.url),
  "utf8"
);
const updatePrompt = readFileSync(
  new URL("../client/src/components/NSOSUpdatePrompt.tsx", import.meta.url),
  "utf8"
);
const staticServer = readFileSync(
  new URL("../server/_core/vite.ts", import.meta.url),
  "utf8"
);

describe("NSOS installable web app", () => {
  it("exposes standalone app metadata and the supplied NSOS app icon", () => {
    expect(html).toContain('rel="manifest"');
    expect(manifest).toContain('"display": "standalone"');
    expect(manifest).toContain('"short_name": "NSOS"');
    expect(manifest).toContain('"src": "/icons/nsos-icon-192.png"');
    expect(manifest).toContain('"src": "/icons/nsos-icon-512.png"');
    expect(html).toContain('sizes="180x180" href="/icons/nsos-icon-180.png"');
  });

  it("registers a service worker only in the production build", () => {
    expect(bootstrap).toContain('"serviceWorker" in navigator');
    expect(bootstrap).toContain("import.meta.env.PROD");
    expect(bootstrap).toContain('register("/sw.js")');
  });

  it("uses an offline shell without caching NSOS API responses", () => {
    expect(worker).toContain('const CACHE_NAME = "nsos-shell-v8"');
    expect(worker).toContain('"/offline.html"');
    expect(worker).toContain('url.pathname.startsWith("/api/")');
    expect(worker).toContain('request.mode === "navigate"');
    expect(worker).toContain('"/icons/nsos-icon-512.png"');
    expect(staticServer).toContain('path.basename(filePath) === "sw.js"');
    expect(staticServer).toContain('Cache-Control", "no-store, no-cache, must-revalidate"');
  });

  it("lets an installed user refresh an update instead of silently replacing the active app", () => {
    expect(worker).toContain('event.data?.type === "NSOS_SKIP_WAITING"');
    expect(worker).not.toContain("then(() => self.skipWaiting())");
    expect(updatePrompt).toContain("navigator.serviceWorker.getRegistration()");
    expect(updatePrompt).toContain("registration.update()");
    expect(updatePrompt).toContain('"controllerchange"');
    expect(updatePrompt).toContain('type: "NSOS_SKIP_WAITING"');
    expect(updatePrompt).toContain("Refresh NSOS");
  });

  it("downloadable PC mobile with browser prompt, iOS steps and header request", () => {
    expect(prompt).toContain('"beforeinstallprompt"');
    expect(prompt).toContain("event.preventDefault()");
    expect(prompt).toContain("deferredPrompt.prompt()");
    expect(prompt).toContain("nsos:pwa-install-dismissed");
    expect(prompt).toContain("bottom-24");
    expect(prompt).toContain("sm:bottom-5");
    expect(prompt).toContain("nsos:install-request");
    expect(prompt).toContain("Add to Home Screen");
    expect(manifest).toContain("\"purpose\": \"maskable\"");
    expect(manifest).toContain("\"shortcuts\"");
    expect(manifest).toContain("\"screenshots\"");
  });
});
