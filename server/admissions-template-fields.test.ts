import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ADMISSION_TEMPLATE_FIELD_IDS,
  ADMISSION_TEMPLATE_FIELD_OPTIONS,
  normaliseAdmissionTemplateFields,
} from "../shared/admissionTemplateFields";
import { publicAdmissionTemplate } from "./db/core";

describe("admissions template fields", () => {
  it("includes State of origin and Local Government Area of origin", () => {
    expect(ADMISSION_TEMPLATE_FIELD_IDS).toContain("stateOfOrigin");
    expect(ADMISSION_TEMPLATE_FIELD_IDS).toContain(
      "localGovernmentOfOrigin"
    );
    expect(ADMISSION_TEMPLATE_FIELD_OPTIONS).toContainEqual([
      "stateOfOrigin",
      "State of origin",
    ]);
    expect(ADMISSION_TEMPLATE_FIELD_OPTIONS).toContainEqual([
      "localGovernmentOfOrigin",
      "Local Government Area of origin",
    ]);
  });

  it("keeps every UI optional field through normalisation", () => {
    expect(
      normaliseAdmissionTemplateFields([...ADMISSION_TEMPLATE_FIELD_IDS])
    ).toEqual([...ADMISSION_TEMPLATE_FIELD_IDS]);
    expect(ADMISSION_TEMPLATE_FIELD_IDS).toHaveLength(17);
  });

  it("maps the localGovernmentArea alias and adds State of origin", () => {
    expect(normaliseAdmissionTemplateFields(["localGovernmentArea"])).toEqual([
      "localGovernmentOfOrigin",
      "stateOfOrigin",
    ]);
    expect(
      normaliseAdmissionTemplateFields([
        "localGovernmentArea",
        "localGovernmentOfOrigin",
        "stateOfOrigin",
      ])
    ).toEqual(["localGovernmentOfOrigin", "stateOfOrigin"]);
  });

  it("drops unknown fields instead of failing the whole save", () => {
    expect(
      normaliseAdmissionTemplateFields(["stateOfOrigin", "notAField", 42])
    ).toEqual(["stateOfOrigin"]);
  });

  it("preserves all fields in the public template", () => {
    const template = publicAdmissionTemplate({
      admissionTitle: "Admission form",
      headerTagline: null,
      headerLogoUrl: null,
      headerAddressLine: null,
      headerContactLine: null,
      admissionFields: [...ADMISSION_TEMPLATE_FIELD_IDS],
      declarationText: null,
      requireDeclaration: true,
    });
    expect(template.admissionFields).toEqual([
      ...ADMISSION_TEMPLATE_FIELD_IDS,
    ]);
  });

  it("renders every field on the public admissions form", () => {
    const page = readFileSync(
      new URL("../client/src/pages/PublicAdmissions.tsx", import.meta.url),
      "utf8"
    );
    for (const id of ADMISSION_TEMPLATE_FIELD_IDS) {
      expect(page).toContain(`${id}: { label:`);
    }
    expect(page).toContain('stateOfOrigin: { label: "State of origin", type: "originState" }');
    expect(page).toContain(
      'localGovernmentOfOrigin: { label: "Local Government Area of origin", type: "originLga" }'
    );
  });

  it("uses the shared list in the template studio UI", () => {
    const studio = readFileSync(
      new URL(
        "../client/src/components/DocumentTemplateStudio.tsx",
        import.meta.url
      ),
      "utf8"
    );
    expect(studio).toContain("ADMISSION_TEMPLATE_FIELD_OPTIONS");
  });
});
