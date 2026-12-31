import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EcosystemHome from "./EcosystemHome";

describe("School OS landing", () => {
  it("leads with plain words and a clear next step", () => {
    const html = renderToStaticMarkup(createElement(EcosystemHome));
    expect(html).toContain("School records, fees and");
    expect(html).toContain("results in one place.");
    expect(html).toContain("It is free to use.");
    expect(html).toContain("Fees are owing");
    expect(html).toContain("Attendance registers arrive late");
    expect(html).toContain("Result week becomes nights");
    expect(html).toContain("Open one screen.");
    expect(html).toContain("Know your school.");
    expect(html).toContain("Book a walkthrough");
    expect(html).toContain('href="/start"');
    expect(html).toContain('href="/app"');
    expect(html).toContain("data:image/webp;base64,");
    expect(html).toContain("Owner view");
    expect(html).toContain("Illustrative owner view");
    expect(html).toContain("Set up your school");
    expect(html).toContain("See what it does");
    expect(html).not.toContain("—");
    expect(html).not.toContain("–");
  });
});

describe("School OS landing performance contract", () => {
  it("does not bundle the dashboard into the landing or block first paint", async () => {
    const { readFileSync } = await import("node:fs");
    const app = readFileSync(new URL("../App.tsx", import.meta.url), "utf8");
    const html = readFileSync(
      new URL("../../index.html", import.meta.url),
      "utf8"
    );
    expect(app).toContain('lazy(() => import("./pages/Home"))');
    expect(app).not.toContain('import Home from "./pages/Home"');
    expect(html).toContain("Loading NSOS, Nigeria School Operating System.");
    expect(html).not.toContain("School records, fees and not run on memory");
    expect(html).not.toContain("%VITE_ANALYTICS_ENDPOINT%");
  });
});
