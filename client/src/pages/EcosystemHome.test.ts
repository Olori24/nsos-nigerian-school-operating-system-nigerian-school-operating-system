import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import EcosystemHome from "./EcosystemHome";

describe("School OS landing", () => {
  it("leads with school pain, solution and a clear buying step", () => {
    const html = renderToStaticMarkup(createElement(EcosystemHome));
    expect(html).toContain("Your school should not run on memory, paper and");
    expect(html).toContain("Fees are owing");
    expect(html).toContain("Attendance registers arrive late");
    expect(html).toContain("Result week becomes nights");
    expect(html).toContain("Open one screen. Know your school.");
    expect(html).toContain("Book my walkthrough");
    expect(html).toContain('href="/start"');
    expect(html).toContain('href="/app"');
    expect(html).toContain("/images/school-owner-morning.webp");
    expect(html).not.toContain("—");
    expect(html).not.toContain("–");
  });
});
