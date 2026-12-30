import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) =>
  readFileSync(new URL(path, import.meta.url), "utf8");

function luminance(hex: string) {
  const channels = [1, 3, 5].map(index => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.04045
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(foreground: string, background: string) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort(
    (a, b) => b - a,
  );
  return (light + 0.05) / (dark + 0.05);
}

describe("shield theme contrast", () => {
  it("keeps every paired text and surface at WCAG AA or better", () => {
    const pairs: [string, string][] = [
      ["#0b2350", "#eff2f7"], // light ink on ivory
      ["#4d6076", "#ffffff"], // light muted on card
      ["#4d6076", "#eff2f7"], // light muted on ivory
      ["#ffffff", "#0b6b4f"], // white on emerald action
      ["#0b6b4f", "#ffffff"], // emerald text on card
      ["#7a5410", "#fffaf0"], // gold ink on gold tint
      ["#f4f7ff", "#07162f"], // dark ink on navy background
      ["#f4f7ff", "#0d2247"], // dark ink on navy card
      ["#c9d5ec", "#0d2247"], // dark muted on navy card
      ["#6ee7b7", "#0d2247"], // emerald text on navy card
      ["#f0cd78", "#0d2247"], // gold text on navy card
      ["#f4f7ff", "#0a1d3d"], // input text
      ["#b9c6de", "#0a1d3d"], // input placeholder
      ["#0b2350", "#f0cd78"], // active tab and sidebar
      ["#171106", "#d8b45a"], // gold button ink
      ["#fda4af", "#0d2247"], // danger text on navy card
    ];
    for (const [foreground, background] of pairs) {
      expect(
        contrast(foreground, background),
        `${foreground} on ${background}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("flips dark surfaces and their text together", () => {
    const css = read("../client/src/index.css");
    expect(css).toContain("--shield-navy: #0b2350");
    expect(css).toContain("--shield-gold: #d8b45a");
    expect(css).toContain("--shield-emerald: #0b6b4f");
    expect(css).toContain('.dark [class*="bg-[#f"]');
    expect(css).toContain('.dark [class*="text-[#3"]');
    expect(css).toContain('.dark [class*="text-[#7"]');
    expect(css).toContain('.dark [class*="linear-gradient"]');
    expect(css).toContain(".dark .import-paste-panel");
    expect(css).toContain(".mobile-tab-active");
    expect(css).not.toContain(
      ".dark .bg-white, .dark .bg-\\[\\#f9fdfc\\]",
    );
  });

  it("keeps the screenshot surfaces readable and tappable", () => {
    const home = read("../client/src/pages/Home.tsx");
    expect(home).toContain("mobile-tab-bar");
    expect(home).toContain("mobile-tab-active");
    expect(home).not.toContain('active ? "bg-white text-[#092a1f]"');
    for (const file of [
      "StudentMigrationWorkspace.tsx",
      "StaffMigrationWorkspace.tsx",
    ]) {
      const source = read(`../client/src/components/${file}`);
      expect(source).toContain("import-paste-panel");
      expect(source).toContain("min-h-11");
      expect(source).toContain("text-[11px] leading-5");
    }
  });
});
