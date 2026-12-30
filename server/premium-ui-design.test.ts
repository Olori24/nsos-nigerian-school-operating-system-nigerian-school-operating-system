import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

function luminance(hex: string) {
  const channels = [1, 3, 5].map(index => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}
function contrast(foreground: string, background: string) {
  const [light, dark] = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

describe("refined School OS UI design", () => {
  it("uses navy, gold, emerald and ivory with AA text pairs", () => {
    const css = read("../client/src/index.css");
    for (const hook of [".premium-school-ui", ".premium-hero", ".premium-card", ".premium-donut", ".premium-progress", ".mobile-tab-bar"]) {
      expect(css).toContain(hook);
    }
    const pairs: [string, string][] = [
      ["#0b2350", "#fbf8f1"],
      ["#4d6076", "#ffffff"],
      ["#ffffff", "#0b2350"],
      ["#f0cd78", "#0b2350"],
      ["#ffffff", "#0b6b4f"],
      ["#073d2c", "#e0f2ec"],
      ["#f4f7ff", "#0d2247"],
      ["#c9d5ec", "#0d2247"],
      ["#0b2350", "#f0cd78"],
    ];
    for (const [foreground, background] of pairs) {
      expect(contrast(foreground, background), `${foreground} on ${background}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("renders Morning Brief and fee recovery through registered OpenUI components", () => {
    const brief = read("../client/src/components/MorningBrief.tsx");
    const core = read("../shared/morningBriefCore.ts");
    expect(brief).toContain('name: "FeeRecoveryCard"');
    expect(brief).toContain("createLibrary");
    expect(brief).toContain("FeeRecoveryCard.ref");
    expect(core).toContain("fees = FeeRecoveryCard(");
    expect(core).not.toContain("RawHTML");
    expect(core).not.toContain("PayNow");
  });

  it("matches the chosen dashboard, fees, absence, results and bottom navigation", () => {
    const home = read("../client/src/pages/Home.tsx");
    const fees = read("../client/src/components/FeeDebtorCentre.tsx");
    const absence = read("../client/src/components/AbsenceAlert.tsx");
    const results = read("../client/src/components/OneClickResults.tsx");
    expect(home).toContain("premium-school-ui");
    expect(home).toContain("<GlobalSearch");
    expect(home).toContain('{ id: "search", label: "Search", icon: Search }');
    expect(home).toContain("mobile-tab-bar");
    expect(fees).toContain("Fees ledger");
    expect(fees).toContain("Collection by class");
    expect(fees).not.toContain("premium-donut");
    expect(absence).not.toContain("premium-hero");
    expect(absence).toContain("premium-avatar");
    expect(results).toContain("Absence &amp; Results");
    expect(results).toContain("Publish results");
  });
});

describe("anti AI slop system", () => {
  it("keeps one accent, large targets, snap, tabular figures and delta only motion", () => {
    const css = read("../client/src/index.css");
    expect(css).toContain("--accent-action: #0b6b4f");
    expect(css).toContain(".premium-gold-rule, .ledger-rule { display: none; }");
    expect(css).toContain("font-variant-numeric: tabular-nums");
    expect(css).toContain("scroll-snap-type: x proximity");
    expect(css).toContain(".premium-school-ui [data-slot=\"button\"] { min-height: 48px;");
    expect(css).toContain(".mobile-tab-bar button { min-height: 56px; }");
    expect(css).toContain("html { scroll-behavior: auto; }");
    expect(css).toContain(".nsos-success-pop, .hc-error-shake, .onboarding-completion-confetti,");
    expect(css).toContain("animation: hc-fade 120ms ease both");
  });

  it("removes filler from key screens and keeps one focal action each", () => {
    const brief = read("../client/src/components/MorningBrief.tsx");
    const fees = read("../client/src/components/FeeDebtorCentre.tsx");
    const absence = read("../client/src/components/AbsenceAlert.tsx");
    const results = read("../client/src/components/OneClickResults.tsx");
    const hub = read("../client/src/components/FeatureHub.tsx");
    for (const screen of [brief, fees, absence, results, hub]) {
      expect(screen).not.toContain("#f0cd78");
      expect(screen).not.toContain("#d8b45a");
      expect(screen).not.toContain("uppercase tracking");
      expect(screen).not.toContain("display-face");
    }
    expect(brief).not.toContain("premium-donut");
    expect(fees).toContain("snap-row");
    expect(hub).toContain("snap-row");
    expect(fees).toContain("Queue reminders for approval");
    expect(fees).toContain("Fees ledger");
    expect(brief).toContain("Needs attention");
    expect(brief).toContain('queueCard("AbsenceQueueCard"');
    expect(brief).toContain('queueCard("ParentDeskCard"');
    expect(brief).toContain('queueCard("ResultsReadinessCard"');
    expect(absence).toContain("absence alert");
    expect(results).toContain("Publish results");
  });
});

describe("shield palette, no old olive", () => {
  it("key screens carry no sage or olive grey hex values", () => {
    const screens = [
      "../client/src/components/MorningBrief.tsx",
      "../client/src/components/FeeDebtorCentre.tsx",
      "../client/src/components/AbsenceAlert.tsx",
      "../client/src/components/OneClickResults.tsx",
      "../client/src/components/FeatureHub.tsx",
    ].map(read).join("\n");
    for (const old of ["#758079", "#43534c", "#68776e", "#dfe5df", "#e0e5df", "#edf0eb", "#e5e0d2", "#2d4439", "#15201c"]) {
      expect(screens.toLowerCase()).not.toContain(old);
    }
    expect(screens).toContain("#0b2350");
    expect(screens).toContain("#0b6b4f");
  });
});
