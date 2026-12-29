import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  reunionGuestCsv,
  reunionInviteCsv,
  reunionInviteEligible,
  reunionInviteMessage,
  reunionMilestone,
  reunionRsvpDecision,
  reunionSummary,
  validateReunionEvent,
} from "../shared/reunionCore";

const eventInput = {
  title: "Class of 2016 ten year reunion",
  cohortYear: 2016,
  date: "2026-12-20",
  time: "14:00",
  venue: "School hall",
  city: "Lagos",
  capacity: 3,
  ticketPriceNgn: 5000,
  rsvpDeadline: "2026-12-10",
  status: "published" as const,
};
const event = validateReunionEvent(eventInput).event;

const alumnus = (overrides: Record<string, unknown> = {}) => ({
  name: "Adaeze Okafor",
  admissionNo: "ADM001",
  graduationYear: 2016,
  email: "adaeze@example.com",
  phone: "+2348012345678",
  completeness: { outreachReady: true },
  ...overrides,
});

describe("reunion manager", () => {
  it("validates event title, dates, capacity, price and published venue", () => {
    expect(validateReunionEvent(eventInput).ok).toBe(true);
    expect(validateReunionEvent({ ...eventInput, title: "Hi" }).ok).toBe(false);
    expect(validateReunionEvent({ ...eventInput, date: "2026-02-30" }).errors.join(" ")).toContain("valid reunion date");
    expect(validateReunionEvent({ ...eventInput, rsvpDeadline: "2026-12-21" }).errors.join(" ")).toContain("cannot be after");
    expect(validateReunionEvent({ ...eventInput, capacity: 0 }).ok).toBe(false);
    expect(validateReunionEvent({ ...eventInput, ticketPriceNgn: -1 }).ok).toBe(false);
    expect(validateReunionEvent({ ...eventInput, venue: "" }).errors.join(" ")).toContain("venue before publishing");
    expect(validateReunionEvent({ ...eventInput, venue: "", status: "draft" }).ok).toBe(true);
    expect(validateReunionEvent({ ...eventInput, cohortYear: null, capacity: null }).event)
      .toMatchObject({ cohortYear: null, capacity: null });
  });

  it("labels milestones from cohort year", () => {
    expect(reunionMilestone(2016, "2026-12-20")).toBe("10 year reunion");
    expect(reunionMilestone(2026, "2026-12-20")).toBeNull();
    expect(reunionMilestone(null, "2026-12-20")).toBeNull();
  });

  it("gates invites on cohort match and consent, never on a saved number alone", () => {
    expect(reunionInviteEligible(event, alumnus())).toMatchObject({ cohortMatch: true, inviteReady: true });
    const noConsent = reunionInviteEligible(event, alumnus({ completeness: { outreachReady: false } }));
    expect(noConsent).toMatchObject({ cohortMatch: true, inviteReady: false });
    expect(noConsent.note).toContain("Do not invite");
    const wrongCohort = reunionInviteEligible(event, alumnus({ graduationYear: 2017 }));
    expect(wrongCohort).toMatchObject({ cohortMatch: false, inviteReady: false });
    expect(reunionInviteEligible({ cohortYear: null }, alumnus({ graduationYear: 1999 })).inviteReady).toBe(true);
  });

  it("moves attending RSVPs to waitlist when capacity is full, counting guests", () => {
    const others = [{ status: "attending" as const, guests: 1 }];
    const fits = reunionRsvpDecision({ event, requested: "attending", guests: 0, otherRsvps: others, today: "2026-12-01" });
    expect(fits).toMatchObject({ ok: true, status: "attending" });
    const full = reunionRsvpDecision({ event, requested: "attending", guests: 1, otherRsvps: others, today: "2026-12-01" });
    expect(full).toMatchObject({ ok: true, status: "waitlist" });
    expect(full.note).toContain("waitlist");
    const maybe = reunionRsvpDecision({ event, requested: "maybe", guests: 5, otherRsvps: others, today: "2026-12-01" });
    expect(maybe).toMatchObject({ ok: true, status: "maybe" });
  });

  it("closes RSVPs after deadline, cancellation and completion", () => {
    const late = reunionRsvpDecision({ event, requested: "attending", otherRsvps: [], today: "2026-12-11" });
    expect(late.ok).toBe(false);
    expect(late.note).toContain("RSVP deadline");
    expect(reunionRsvpDecision({ event: { ...event, status: "cancelled" }, requested: "maybe", otherRsvps: [], today: "2026-12-01" }).ok).toBe(false);
    expect(reunionRsvpDecision({ event: { ...event, status: "completed" }, requested: "attending", otherRsvps: [], today: "2026-12-01" }).ok).toBe(false);
    // Declines still record after the deadline so the guest list stays honest.
    expect(reunionRsvpDecision({ event, requested: "declined", otherRsvps: [], today: "2026-12-15" }).ok).toBe(true);
  });

  it("summarises seats and expected ticket value as a planning figure only", () => {
    const summary = reunionSummary(
      [{ ...event, eventId: "e1" }],
      [
        { eventId: "e1", status: "attending", guests: 1 },
        { eventId: "e1", status: "checked_in", guests: 0 },
        { eventId: "e1", status: "waitlist", guests: 2 },
        { eventId: "e1", status: "maybe", guests: 0 },
        { eventId: "e1", status: "declined", guests: 0 },
      ],
      "2026-12-01",
    );
    expect(summary).toMatchObject({ events: 1, upcoming: 1, attendingSeats: 3, waitlist: 1, checkedIn: 1 });
    expect(summary.expectedTicketValueNgn).toBe(15000);
    expect(summary.note).toContain("no payment is collected");
    expect(reunionSummary([], [], "2026-12-01").note).toContain("No reunions yet");
  });

  it("builds a manual invite message with venue, price and deadline", () => {
    const message = reunionInviteMessage({ schoolName: "NSOS Institute", event, alumnusName: "Adaeze" });
    expect(message).toContain("Hello Adaeze");
    expect(message).toContain("School hall, Lagos");
    expect(message).toContain("NGN 5,000");
    expect(message).toContain("RSVP by 2026-12-10");
    const free = reunionInviteMessage({ event: { ...event, ticketPriceNgn: 0 }, alumnusName: "Bello" });
    expect(free).toContain("Entry is free");
  });

  it("exports guest CSV and consent-only invite CSV", () => {
    const guests = reunionGuestCsv(event, [
      { name: "Adaeze Okafor", admissionNo: "ADM001", graduationYear: 2016, status: "attending", guests: 1, email: "adaeze@example.com", phone: "+2348012345678" },
      { name: "Bello Musa", admissionNo: "ADM002", graduationYear: 2016, status: "waitlist", guests: 0 },
    ]);
    expect(guests.split("\n")).toHaveLength(3);
    expect(guests).toContain("attending,1,2");
    const invites = reunionInviteCsv(event, [
      alumnus(),
      alumnus({ name: "Bello Musa", admissionNo: "ADM002", completeness: { outreachReady: false } }),
      alumnus({ name: "Chiamaka Eze", admissionNo: "ADM003", graduationYear: 2017 }),
    ]);
    expect(invites.split("\n")).toHaveLength(2);
    expect(invites).toContain("Adaeze Okafor");
    expect(invites).not.toContain("Bello Musa");
    expect(invites).not.toContain("Chiamaka Eze");
  });

  it("wires admin-only server routes, tenant scope and Results screen", () => {
    const core = readFileSync(new URL("./db/core.ts", import.meta.url), "utf8");
    const router = readFileSync(new URL("./routers/nsos.ts", import.meta.url), "utf8");
    const component = readFileSync(new URL("../client/src/components/ReunionManager.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    expect(core).toContain("opsReunionOverview");
    expect(core).toContain("opsSaveReunionEvent");
    expect(core).toContain("opsSaveReunionRsvp");
    expect(core).toContain("reunionInviteEligible");
    expect(core).toContain("opsAlumniOverview");
    expect(router).toContain("reunionOverview: schoolAdminProcedure");
    expect(router).toContain("saveReunionEvent: schoolAdminProcedure");
    expect(router).toContain("saveReunionRsvp: schoolAdminProcedure");
    expect(router).toContain('"reunion"');
    expect(component).toContain("Reunion manager");
    expect(component).toContain("Nothing sends automatically");
    expect(component).toContain("Consented invite CSV");
    expect(home).toContain("<ReunionManager");
  });
});
