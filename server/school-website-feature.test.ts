import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { publicSchoolWebsitePayload } from "./db/core";

const root = resolve(import.meta.dirname, "..");
const read = (path: string) => readFileSync(resolve(root, path), "utf8");
const studio = read("client/src/components/WebsiteStudio.tsx");
const page = read("client/src/pages/SchoolWebsite.tsx");
const catalog = read("client/src/lib/featureCatalog.ts");
const core = read("server/db/core.ts");
const router = read("server/routers/nsos.ts");

const school = { name: "Real School", shortCode: "REAL1", state: "Lagos" } as any;
const website = {
  headline: "Headline", introduction: "Intro", primaryColor: "#0b6b4f",
  contactEmail: "hello@real.example", contactPhone: "0800", campusLocation: "Ikeja",
  admissionsEnabled: true, visualTheme: "modern",
  websiteContent: { about: "About", showContact: false },
} as any;

describe("school website feature", () => {
  it("hides contact details when owner turns visibility off", () => {
    const payload = publicSchoolWebsitePayload({ school, website }, { logoUrl: null, heroUrl: null });
    expect(payload.website.contactEmail).toBeNull();
    expect(payload.website.contactPhone).toBeNull();
    expect(payload.website.campusLocation).toBeNull();
  });

  it("carries real classes subjects announcements and gallery only", () => {
    const payload = publicSchoolWebsitePayload(
      { school, website: { ...website, websiteContent: { showContact: true } } },
      { logoUrl: null, heroUrl: null },
      {
        classes: [{ name: "Primary 1", level: "Primary", arm: "A" }],
        subjects: [{ name: "Mathematics" }],
        announcements: [{ title: "Resumption", body: "School resumes Monday.", publishedAt: null }],
        gallery: [{ label: "Assembly", url: "https://example.com/a.jpg" }],
      },
    );
    expect(payload.classes).toHaveLength(1);
    expect(payload.subjects[0].name).toBe("Mathematics");
    expect(payload.announcements[0].title).toBe("Resumption");
    expect(payload.gallery[0].label).toBe("Assembly");
    expect(payload.admissionsUrl).toContain("/apply/REAL1");
  });

  it("queries tenant scoped active and everyone published records", () => {
    expect(core).toContain('eq(classes.schoolId, schoolId), eq(classes.status, "active")');
    expect(core).toContain('eq(subjects.schoolId, schoolId), eq(subjects.status, "active")');
    expect(core).toContain('eq(announcements.audience, "everyone")');
    expect(core).toContain('eq(schoolWebsiteMedia.purpose, "hero")');
    expect(router).toContain("showContact: z.boolean().optional()");
    expect(router).toContain("websiteAdminProcedure");
  });

  it("has owner controls preview copy link anchor and search words", () => {
    expect(studio).toContain('id="feature-school-website"');
    expect(studio).toContain("Show contact details on public page");
    expect(studio).toContain("Copy link");
    expect(studio).toContain("Publish website");
    expect(studio).toContain("Unpublish website");
    expect(studio).toContain("publicData={config.data.publicData}");
    expect(catalog).toContain('anchor: "feature-school-website"');
    expect(catalog).toContain("publish unpublish preview copy link classes announcements gallery contact");
  });

  it("public page shows real sections with 48px targets and no invented slogans", () => {
    expect(page).toContain('id="classes"');
    expect(page).toContain('id="announcements"');
    expect(page).toContain('id="gallery"');
    expect(page).toContain("min-h-12");
    expect(page).not.toContain("Learn</span>");
    expect(page).not.toContain("Belong");
    expect(page).not.toContain("Achieve");
    expect(page).not.toContain("—");
    expect(studio).not.toContain("—");
  });
});
