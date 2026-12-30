import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

describe("School OS full premium UI and global search", () => {
  it("puts a prominent search bar in the header on mobile and desktop", () => {
    const home = read("../client/src/pages/Home.tsx");
    expect(home).toContain("<GlobalSearch role={role!} onOpen={openFeature} />");
    expect(home).toContain("order-3 w-full");
    expect(home).toContain("md:max-w-xl md:flex-1");
    expect(home).not.toContain('aria-label="Search students, fees and reports"');
    expect(home).toContain('window.dispatchEvent(new Event("nsos:open-search"))');
  });

  it("search supports keyboard, results, popular terms and empty state", () => {
    const search = read("../client/src/components/GlobalSearch.tsx");
    for (const token of ["Search School OS", "Ctrl K", "ArrowDown", "ArrowUp", "Enter", "Escape", "searchFeatures(role, query)", "No feature matches that search", "who owes fees", 'role="listbox"', "aria-activedescendant"]) {
      expect(search).toContain(token);
    }
  });

  it("design system reaches cards, tables, forms, tabs, dialogs and states", () => {
    const css = read("../client/src/index.css");
    for (const token of ["Full premium system v2", "table thead th", "min-height: 48px", '[role="tablist"]', '[data-slot="dialog-content"]', '[data-slot="empty"]', '[data-slot="skeleton"]', "inset 0 3px 0 rgba(216,180,90,.55)", "@media print"]) {
      expect(css).toContain(token);
    }
  });

  it("uses custom NSOS icons, no generic lucide look", () => {
    const icons = read("../client/src/components/icons.tsx");
    expect(icons).toContain("NSOS custom icon system");
    expect(icons).toContain('data-nsos-icon');
    expect(icons).not.toContain("#d8b45a");
    expect(read("../client/src/pages/Home.tsx")).not.toContain("lucide-react");
    expect(read("../client/src/components/GlobalSearch.tsx")).toContain("@/components/icons");
  });

  it("feature hub search is focused and labelled", () => {
    const hub = read("../client/src/components/FeatureHub.tsx");
    expect(hub).toContain('id="feature-hub-search" autoFocus');
  });
});
