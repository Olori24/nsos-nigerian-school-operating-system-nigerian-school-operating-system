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

  it("materialises shield app icon PNGs at build time", async () => {
    const { createHash } = await import("node:crypto");
    const script = read("../scripts/write-app-icons.mjs");
    const expected: Record<number, string> = {
      32: "2e009c66ee53b6f986aee57b7e277f21ac5afb3ca60258daf21442a75f40cb6a",
      180: "c9ac5e775a9ba9a098aad21d2fbb047afa7aad8a1219ad9b3ac1b6f0f95d0017",
      192: "41aefed1c9862477ab638c0b6e78e89c9e3b22675cfec54bd4aaed24d930a93c",
      512: "e554b87ac1edaa90bd8863e4049134fcb41faa5fdcd535f93a8a179969cc6a55",
    };
    for (const [size, sha256] of Object.entries(expected)) {
      const match = script.match(new RegExp(`  ${size}: \x60([^\x60]*)\x60`));
      expect(match, `icon ${size} embedded`).not.toBeNull();
      const png = Buffer.from(match![1].replace(/\s/g, ""), "base64");
      expect(png.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
      expect(png.readUInt32BE(16)).toBe(Number(size));
      expect(png.readUInt32BE(20)).toBe(Number(size));
      expect(createHash("sha256").update(png).digest("hex")).toBe(sha256);
    }
    const pkg = JSON.parse(read("../package.json"));
    expect(pkg.scripts.build).toContain("node scripts/write-app-icons.mjs &&");
    expect(read("../client/public/sw.js")).toContain("nsos-shell-v11");
  });
});
