import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("installed NSOS skills in School OS", () => {
  it("keeps the mobile tab bar to five labelled destinations with thumb search", () => {
    const home = read("../pages/Home.tsx");
    expect(home).toContain("function MobileTabBar");
    expect(home).toContain('label: "Search"');
    expect(home).toContain('id="student-search"');
    expect(home).toContain("aria-current={active ? \"page\" : undefined}");
    expect(home).toContain("env(safe-area-inset-bottom)");
    expect(home).toContain("min-h-14");
  });

  it("keeps the day and night toggle clear of the mobile More tab", () => {
    const app = read("../App.tsx");
    expect(app).toContain(
      "bottom-[calc(max(0.75rem,env(safe-area-inset-bottom))_+_5.75rem)]"
    );
    expect(app).toContain("lg:bottom-5 lg:right-5");
    expect(app).not.toContain("sm:bottom-5 sm:right-5");
  });

  it("keeps the walkthrough form ready to call a school back fast", () => {
    const lead = read("../pages/LeadCapture.tsx");
    for (const text of ["Book your School OS walkthrough", "WhatsApp number", "Your role", "Pupil count", "Biggest pain today", "Best time to talk", "Book my walkthrough", 'inputMode="tel" autoComplete="tel"', 'href="/privacy"', 'href="/terms"']) {
      expect(lead).toContain(text);
    }
    expect(lead).not.toContain("we'll keep you updated");
    expect(lead).not.toMatch(/[\u2013\u2014]/);
  });

  it("uses accessible premium loaders and calm transitions", () => {
    const css = read("../index.css");
    const skeleton = read("../components/ui/skeleton.tsx");
    expect(skeleton).toContain('aria-hidden="true"');
    expect(css).toContain(".nsos-skeleton::after");
    expect(css).toContain(".nsos-success-pop");
    expect(css).toContain(".hc-check-draw");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("@media (forced-colors: active)");
  });

  it("keeps form keyboards, autofill and legal links close to the action", () => {
    const home = read("../pages/Home.tsx");
    const admissions = read("../pages/PublicAdmissions.tsx");
    expect(home).toContain('inputMode="tel" autoComplete="tel"');
    expect(home).toContain('inputMode="email" autoComplete="email"');
    expect(home).toContain('href="/terms"');
    expect(home).toContain('href="/privacy"');
    expect(admissions).toContain('href="/terms"');
    expect(admissions).toContain('href="/privacy"');
  });
});
