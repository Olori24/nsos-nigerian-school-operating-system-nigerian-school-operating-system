import { describe, expect, it } from "vitest";
import { familyAnnouncementVisible } from "./db/core";
describe("class announcements reach only linked families", () => {
  it("shows class notice to parent and pupil in that class", () => {
    const item={audience:"class",classId:7};
    expect(familyAnnouncementVisible(item,"guardians",[7])).toBe(true);
    expect(familyAnnouncementVisible(item,"students",[7])).toBe(true);
  });
  it("hides class notice from other classes and staff notices from families", () => {
    expect(familyAnnouncementVisible({audience:"class",classId:7},"guardians",[8])).toBe(false);
    expect(familyAnnouncementVisible({audience:"staff",classId:null},"students",[7])).toBe(false);
    expect(familyAnnouncementVisible({audience:"everyone",classId:null},"guardians",[])).toBe(true);
  });
});
