import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { featureCatalog, featuresForRole, searchFeatures } from "../client/src/lib/featureCatalog";

const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const workbench = readFileSync(new URL("../client/src/components/AllFeaturesWorkbench.tsx", import.meta.url), "utf8");
const cashAssurance = readFileSync(new URL("../client/src/components/CashAssuranceWorkbench.tsx", import.meta.url), "utf8");
const websiteStudio = readFileSync(new URL("../client/src/components/WebsiteStudio.tsx", import.meta.url), "utf8");
const payrollWorkbench = readFileSync(new URL("../client/src/components/PayrollWorkbench.tsx", import.meta.url), "utf8");

describe("feature hub catalogue", () => {
  it("has unique plain named features across the required categories", () => {
    expect(new Set(featureCatalog.map(feature => feature.id)).size).toBe(featureCatalog.length);
    expect(featureCatalog.length).toBeGreaterThanOrEqual(55);
    for (const category of ["Money", "Results", "Parents", "Admissions", "Alumni"]) {
      expect(featureCatalog.some(feature => feature.category === category)).toBe(true);
    }
    expect(featureCatalog.every(feature => feature.name.length > 3 && feature.plain.length > 20)).toBe(true);
  });

  it("is role aware and never offers money or alumni tools to families", () => {
    expect(featuresForRole("parent").some(feature => feature.category === "Money")).toBe(false);
    expect(featuresForRole("parent").some(feature => feature.id === "alumni-register")).toBe(false);
    expect(featuresForRole("finance").some(feature => feature.id === "fee-debtors")).toBe(true);
    expect(featuresForRole("teacher").some(feature => feature.id === "fee-debtors")).toBe(false);
    expect(featuresForRole("owner").length).toBeGreaterThan(featuresForRole("parent").length);
  });

  it("searches plain words people actually type", () => {
    expect(searchFeatures("owner", "who owes fees").map(feature => feature.id)).toContain("fee-debtors");
    expect(searchFeatures("owner", "report card").map(feature => feature.id)).toContain("report-cards");
    expect(searchFeatures("owner", "reunion").map(feature => feature.id)).toContain("reunions");
    expect(searchFeatures("parent", "homework").map(feature => feature.id)).toContain("family-homework");
    expect(searchFeatures("owner", "fees", "Results")).toHaveLength(0);
  });

  it("every deep link anchor exists in the rendered panels", () => {
    const source = `${home}\n${workbench}\n${cashAssurance}\n${websiteStudio}\n${payrollWorkbench}`;
    for (const feature of featureCatalog) {
      if (!feature.anchor) continue;
      expect(source, `${feature.id} anchor ${feature.anchor}`).toContain(`id="${feature.anchor}"`);
    }
  });

  it("hub is in navigation and mobile search opens it", () => {
    expect(home).toContain('{ id: "features", label: "All features"');
    expect(home).toContain('window.dispatchEvent(new Event("nsos:open-search"))');
    expect(home).toContain("<FeatureHub");
  });
});
