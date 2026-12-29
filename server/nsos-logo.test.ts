import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");

describe("NSOS premium shield logo", () => {
  it("ships clean vector logo, favicon, email and BIMI marks", () => {
    for (const file of [
      "../client/public/icons/nsos-logo.svg",
      "../client/public/icons/nsos-icon.svg",
      "../client/public/icons/nsos-logo-email.svg",
      "../client/public/icons/nsos-bimi.svg",
    ]) {
      const svg = read(file);
      expect(svg).toContain('viewBox="0 0 512 512"');
      expect(svg).toContain("M256 72 L396 120"); // gold shield
      expect(svg).toContain("256,142 366,188"); // graduation cap
      expect(svg).not.toContain("<image"); // true vector, no raster trace
    }
  });

  it("wires svg favicon, manifest icon and navy theme", () => {
    const html = read("../client/index.html");
    const manifest = read("../client/public/manifest.webmanifest");
    expect(html).toContain('rel="icon" type="image/svg+xml" href="/icons/nsos-icon.svg"');
    expect(html).toContain('content="#0b2350"');
    expect(manifest).toContain('"/icons/nsos-icon.svg"');
    expect(manifest).toContain('"theme_color": "#0b2350"');
  });

  it("uses the inline vector component in brand headers", () => {
    for (const page of ["Home.tsx", "EcosystemHome.tsx", "LeadCapture.tsx"]) {
      expect(read(`../client/src/pages/${page}`)).toContain("<NsosLogo");
    }
  });
});
