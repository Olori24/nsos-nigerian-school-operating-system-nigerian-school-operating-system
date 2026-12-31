import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("sign in route regression", () => {
  it("every public Sign in link goes to /app, never landing", () => {
    for (const path of ["../client/src/pages/EcosystemHome.tsx", "../client/src/pages/LeadCapture.tsx"]) {
      const source = read(path);
      expect(source).not.toMatch(/href="\/"[^>]*>\s*Sign in/);
      expect(source).toMatch(/href="\/app"[^>]*>\s*Sign in/);
    }
  });

  it("mobile header sign in is visible, not hidden below sm", () => {
    const source = read("../client/src/pages/EcosystemHome.tsx");
    expect(source).not.toContain('hidden min-h-11 items-center rounded-full border border-white/30');
  });

  it("instant shell is neutral and never paints landing on /app", () => {
    const html = read("../client/index.html");
    expect(html).toContain("Loading NSOS, Nigeria School Operating System.");
    expect(html).toContain('href="/app"');
    expect(html).not.toContain("Your school should not run on memory");
  });

  it("service worker does not cache tenant navigation as root or private storage", () => {
    const worker = read("../client/public/sw.js");
    expect(worker).toContain('const CACHE_NAME = "nsos-shell-v12"');
    expect(worker).toContain('url.pathname === "/"');
    expect(worker).not.toContain("/manus-storage/");
    expect(worker).not.toContain("/file-storage/");
  });

  it("login screen heading is sign in, form reachable on phone", () => {
    const home = read("../client/src/pages/Home.tsx");
    expect(home).toContain("Sign in to NSOS.");
    expect(home).toContain("Continue with Google");
  });
});
