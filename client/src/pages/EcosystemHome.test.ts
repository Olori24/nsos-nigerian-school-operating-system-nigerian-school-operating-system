import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EcosystemHome from "./EcosystemHome";

describe("School OS landing", () => {
  it("leads with school pain, solution and a clear buying step", () => {
    const html = renderToStaticMarkup(createElement(EcosystemHome));
    expect(html).toContain("Your school should");
    expect(html).toContain("not run on memory,");
    expect(html).toContain("paper and");
    expect(html).toContain("Fees are owing");
    expect(html).toContain("Attendance registers arrive late");
    expect(html).toContain("Result week becomes nights");
    expect(html).toContain("Open one screen.");
    expect(html).toContain("Know your school.");
    expect(html).toContain("Book my walkthrough");
    expect(html).toContain('href="/start"');
    expect(html).toContain('href="/app"');
    expect(html).toContain("data:image/webp;base64,");
    expect(html).toContain("Monday, 7:04 am");
    expect(html).toContain("Illustrative owner view");
    expect(html).toContain("sl-hero-img");
    expect(html).toContain("prefers-reduced-motion");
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
    expect(html).toContain("Loading NSOS School OS.");
    expect(html).not.toContain("Your school should not run on memory");
    expect(html).not.toContain("%VITE_ANALYTICS_ENDPOINT%");
  });
});
