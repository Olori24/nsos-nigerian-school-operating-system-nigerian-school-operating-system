import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ContactPage, PrivacyPolicy, SupportPage, TermsOfService } from "./LegalPages";

describe("legal pages", () => {
  it("privacy policy covers NDPA roles, children and sub-processors", () => {
    const html = renderToStaticMarkup(createElement(PrivacyPolicy));
    expect(html).toContain("Privacy Policy");
    expect(html).toContain("Nigeria Data Protection Act 2023");
    expect(html).toContain("data controller");
    expect(html).toContain("parent or guardian");
    expect(html).toContain("Enzonic");
    expect(html).toContain("Rapidfile");
    expect(html).toContain("bakande11@gmail.com");
  });

  it("contact and support use working email and NSOS meaning", () => {
    const contact = renderToStaticMarkup(createElement(ContactPage));
    const support = renderToStaticMarkup(createElement(SupportPage));
    expect(contact).toContain("Nigeria School Operating System");
    expect(contact).toContain("bakande11@gmail.com");
    expect(contact).not.toContain("hello@nsos.top");
    expect(support).toContain("NSOS Support");
    expect(support).toContain("Do not send real student records");
  });

  it("terms cover school responsibilities and Nigerian law", () => {
    const html = renderToStaticMarkup(createElement(TermsOfService));
    expect(html).toContain("Terms of Service");
    expect(html).toContain("Federal Republic of Nigeria");
    expect(html).toContain("School data belongs to the school");
  });
});
