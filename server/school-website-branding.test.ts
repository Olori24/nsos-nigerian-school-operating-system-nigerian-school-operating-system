import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const page = readFileSync(resolve(import.meta.dirname, "../client/src/pages/SchoolWebsite.tsx"), "utf8");
const css = readFileSync(resolve(import.meta.dirname, "../client/src/index.css"), "utf8");

describe("school public website branding", () => {
  it("applies the school logo with a generated monogram emblem fallback", () => {
    expect(page).toContain("SchoolEmblem");
    expect(page).toContain("schoolMonogram");
    expect(page).toContain("onError={() => setFailed(true)}");
    expect(page).toContain('alt={`${school.name} logo`}');
  });

  it("uses a flat brand hero with readable white headline text", () => {
    expect(page).not.toContain("linear-gradient");
    expect(page).toContain("backgroundColor: brand");
    expect(page).not.toContain("drop-shadow");
    expect(page).toContain("text-white/90");
    expect(page).not.toContain("text-[#0a2f23]");
  });

  it("keeps the public site in its designed scheme under app dark mode", () => {
    expect(css).toContain(".school-public-site { color-scheme: light; }");
    expect(css).toContain(".dark .school-public-site { background: #f2f9f7 !important;");
    expect(css).not.toContain(".dark .school-public-site { background: #061f17");
  });

  it("validates the brand colour before using it", () => {
    expect(page).toContain("safeBrandColor");
  });
});
