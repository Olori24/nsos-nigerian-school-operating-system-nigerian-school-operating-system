/**
 * Single source of truth for optional admissions form fields.
 * The template studio UI, the save validation, storage filtering and the
 * public admissions form must all use this list so a field shown in the UI
 * can always be saved and rendered.
 */
export const ADMISSION_TEMPLATE_FIELD_OPTIONS = [
  ["middleName", "Applicant middle name"],
  ["dateOfBirth", "Date of birth"],
  ["placeOfBirth", "Place of birth"],
  ["nationality", "Nationality"],
  ["homeTown", "Home town"],
  ["stateOfOrigin", "State of origin"],
  ["localGovernmentOfOrigin", "Local Government Area of origin"],
  ["gender", "Gender"],
  ["residentialAddress", "Residential address"],
  ["postalAddress", "Postal address"],
  ["priorSchool", "Previous school"],
  ["currentClass", "Current class"],
  ["religion", "Religion"],
  ["medicalHistory", "Relevant medical history"],
  ["familyDoctor", "Family doctor or clinic"],
  ["guardianOccupation", "Guardian occupation"],
  ["guardianOfficeAddress", "Guardian office address"],
] as const;

export const ADMISSION_TEMPLATE_FIELD_IDS =
  ADMISSION_TEMPLATE_FIELD_OPTIONS.map(([id]) => id);

export type AdmissionTemplateFieldId =
  (typeof ADMISSION_TEMPLATE_FIELD_OPTIONS)[number][0];

/** Older clients may send this alias for the LGA field. */
export const ADMISSION_FIELD_ALIASES: Record<string, AdmissionTemplateFieldId> =
  {
    localGovernmentArea: "localGovernmentOfOrigin",
  };

export function normaliseAdmissionTemplateFields(
  value: unknown
): AdmissionTemplateFieldId[] {
  if (!Array.isArray(value)) return [];
  const selected: AdmissionTemplateFieldId[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const canonical =
      ADMISSION_FIELD_ALIASES[item] ??
      (ADMISSION_TEMPLATE_FIELD_IDS.includes(
        item as AdmissionTemplateFieldId
      )
        ? (item as AdmissionTemplateFieldId)
        : undefined);
    if (canonical && !selected.includes(canonical)) selected.push(canonical);
  }
  if (
    selected.includes("localGovernmentOfOrigin") &&
    !selected.includes("stateOfOrigin")
  ) {
    selected.push("stateOfOrigin");
  }
  return selected;
}
