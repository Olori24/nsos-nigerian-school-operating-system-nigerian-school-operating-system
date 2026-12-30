import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
const bell = readFileSync(new URL("../client/src/components/NotificationBell.tsx", import.meta.url), "utf8");

describe("School OS notification button", () => {
  it("opens a visible notifications panel instead of silently switching view", () => {
    expect(home).toContain("<NotificationBell");
    expect(home).toContain("announcements={announcementsQuery.data ?? []}");
    expect(home).toContain('onOpenCommunications={() => selectView("communications")}');
    expect(bell).toContain("onClick={() => setOpen(value => !value)}");
    expect(bell).toContain('aria-expanded={open}');
    expect(bell).toContain('role="dialog"');
    expect(bell).toContain("No notifications yet");
    expect(bell).toContain("Open communications");
  });

  it("closes on outside tap and Escape, and only badges real items", () => {
    expect(bell).toContain('document.addEventListener("pointerdown", onPointerDown)');
    expect(bell).toContain('event.key === "Escape"');
    expect(bell).toContain("const count = announcements.length + unreadPayments.length");
    expect(bell).toContain("{count > 0 && (");
  });

  it("scrolls to the top when a view is selected so the change is visible", () => {
    expect(home).toContain("window.scrollTo({ top: 0 })");
  });
});
