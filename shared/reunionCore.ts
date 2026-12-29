// Reunion manager rules: pure, tenant-agnostic.
// Callers must scope every event, alumnus and RSVP to one school first.
// Invites go only to alumni who gave consent to contact. Nothing sends
// automatically and ticket prices are records only: no payment is collected
// or posted by this module.

export type ReunionStatus = "draft" | "published" | "cancelled" | "completed";
export type RsvpStatus = "invited" | "attending" | "maybe" | "declined" | "waitlist" | "checked_in";

export type ReunionEventInput = {
  title?: string | null;
  cohortYear?: number | null;
  date?: string | null;
  time?: string | null;
  venue?: string | null;
  city?: string | null;
  capacity?: number | null;
  ticketPriceNgn?: number | null;
  rsvpDeadline?: string | null;
  description?: string | null;
  status?: ReunionStatus | null;
};

export type ReunionEvent = {
  title: string;
  cohortYear: number | null;
  date: string;
  time: string | null;
  venue: string | null;
  city: string | null;
  capacity: number | null;
  ticketPriceNgn: number;
  rsvpDeadline: string | null;
  description: string | null;
  status: ReunionStatus;
};

const clean = (value: unknown, max: number) => {
  const text = String(value ?? "").trim().replace(/\s+/g, " ").slice(0, max);
  return text || null;
};

const isDate = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
  && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  && new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value;

export function validateReunionEvent(input: ReunionEventInput) {
  const errors: string[] = [];
  const title = clean(input.title, 160);
  if (!title || title.length < 3) errors.push("Give the reunion a title, for example Class of 2016 ten year reunion.");
  if (!isDate(input.date)) errors.push("Choose a valid reunion date.");
  if (input.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time)) errors.push("Use a 24 hour start time, for example 14:00, or leave it blank.");
  if (input.rsvpDeadline && !isDate(input.rsvpDeadline)) errors.push("Choose a valid RSVP deadline, or leave it blank.");
  if (isDate(input.date) && isDate(input.rsvpDeadline) && input.rsvpDeadline > input.date) {
    errors.push("The RSVP deadline cannot be after the reunion date.");
  }
  const cohortYear = input.cohortYear == null ? null : Number(input.cohortYear);
  if (cohortYear !== null && (!Number.isInteger(cohortYear) || cohortYear < 1950 || cohortYear > 2100)) {
    errors.push("Cohort year must be a graduation year, or blank for all alumni.");
  }
  const capacity = input.capacity == null ? null : Number(input.capacity);
  if (capacity !== null && (!Number.isInteger(capacity) || capacity < 1 || capacity > 10000)) {
    errors.push("Capacity must be between 1 and 10,000 seats, or blank for unlimited.");
  }
  const ticketPriceNgn = input.ticketPriceNgn == null ? 0 : Number(input.ticketPriceNgn);
  if (!Number.isFinite(ticketPriceNgn) || ticketPriceNgn < 0 || ticketPriceNgn > 10000000) {
    errors.push("Ticket price must be zero for a free reunion, or a naira amount up to 10,000,000.");
  }
  const status: ReunionStatus = ["draft", "published", "cancelled", "completed"].includes(String(input.status))
    ? (input.status as ReunionStatus) : "draft";
  const venue = clean(input.venue, 200);
  if (status === "published" && !venue) errors.push("Add a venue before publishing the reunion.");
  const event: ReunionEvent = {
    title: title ?? "",
    cohortYear,
    date: isDate(input.date) ? input.date : "",
    time: input.time && /^([01]\d|2[0-3]):[0-5]\d$/.test(input.time) ? input.time : null,
    venue,
    city: clean(input.city, 120),
    capacity,
    ticketPriceNgn: Math.round(ticketPriceNgn),
    rsvpDeadline: isDate(input.rsvpDeadline) ? input.rsvpDeadline : null,
    description: clean(input.description, 2000),
    status,
  };
  return { ok: errors.length === 0, errors, event };
}

/** Milestone label from cohort year to event year, for example 10 year reunion. */
export function reunionMilestone(cohortYear: number | null, date: string) {
  if (!cohortYear || !isDate(date)) return null;
  const years = Number(date.slice(0, 4)) - cohortYear;
  if (years <= 0) return null;
  return `${years} year reunion`;
}

export type ReunionAlumnusLike = {
  graduationYear: number | null;
  completeness: { outreachReady: boolean };
};

/** Invite eligibility: cohort match plus recorded consent with a contact route. */
export function reunionInviteEligible(event: Pick<ReunionEvent, "cohortYear">, alumnus: ReunionAlumnusLike) {
  const cohortMatch = event.cohortYear === null || alumnus.graduationYear === event.cohortYear;
  return {
    cohortMatch,
    inviteReady: cohortMatch && alumnus.completeness.outreachReady,
    note: !cohortMatch
      ? "Different graduation year, so this alumnus is outside the invited cohort."
      : alumnus.completeness.outreachReady
        ? "Consented alumnus in the invited cohort. Invite can be sent manually."
        : "In the cohort, but no consent to contact with a reachable route. Do not invite until consent is recorded.",
  };
}

export type RsvpLike = {
  status: RsvpStatus;
  guests?: number | null;
};

export const rsvpSeats = (rsvp: RsvpLike) =>
  rsvp.status === "attending" || rsvp.status === "checked_in"
    ? 1 + Math.min(5, Math.max(0, Math.floor(Number(rsvp.guests) || 0)))
    : 0;

/**
 * Capacity decision for an attending RSVP. Seats already taken by other
 * attending or checked in guests count. When the event is full the RSVP
 * becomes waitlist, never a silent overbooking.
 */
export function reunionRsvpDecision(input: {
  event: Pick<ReunionEvent, "capacity" | "status" | "rsvpDeadline" | "date">;
  requested: RsvpStatus;
  guests?: number | null;
  otherRsvps: RsvpLike[];
  today: string;
}) {
  const guests = Math.min(5, Math.max(0, Math.floor(Number(input.guests) || 0)));
  if (input.event.status === "cancelled") {
    return { ok: false, status: input.requested, guests, note: "This reunion is cancelled, so RSVPs are closed." };
  }
  if (input.event.status === "completed") {
    return { ok: false, status: input.requested, guests, note: "This reunion is completed, so RSVPs are closed." };
  }
  if (input.requested === "attending" && input.event.rsvpDeadline && input.today > input.event.rsvpDeadline) {
    return { ok: false, status: input.requested, guests, note: `The RSVP deadline was ${input.event.rsvpDeadline}. Extend the deadline on the event to accept more attending RSVPs.` };
  }
  if (input.requested !== "attending" || input.event.capacity === null) {
    return { ok: true, status: input.requested, guests, note: "RSVP recorded." };
  }
  const taken = input.otherRsvps.reduce((sum, rsvp) => sum + rsvpSeats(rsvp), 0);
  const needed = 1 + guests;
  if (taken + needed <= input.event.capacity) {
    return { ok: true, status: "attending" as RsvpStatus, guests, note: "RSVP recorded. Seats are within capacity." };
  }
  return {
    ok: true,
    status: "waitlist" as RsvpStatus,
    guests,
    note: `The venue is full at ${input.event.capacity} seats, so this alumnus joins the waitlist. Promote them if seats open.`,
  };
}

export function reunionSummary(events: (ReunionEvent & { eventId: string })[], rsvps: (RsvpLike & { eventId: string })[], today: string) {
  const byStatus = (status: RsvpStatus) => rsvps.filter(rsvp => rsvp.status === status).length;
  const attendingSeats = rsvps.reduce((sum, rsvp) => sum + rsvpSeats(rsvp), 0);
  const priceByEvent = new Map(events.map(event => [event.eventId, event.ticketPriceNgn]));
  // Expected ticket value is a planning figure only. It is never cash,
  // never collected here and never posts to the school ledger.
  const expectedTicketValueNgn = rsvps.reduce(
    (sum, rsvp) => sum + rsvpSeats(rsvp) * (priceByEvent.get(rsvp.eventId) ?? 0), 0);
  return {
    events: events.length,
    upcoming: events.filter(event => event.status === "published" && event.date >= today).length,
    drafts: events.filter(event => event.status === "draft").length,
    invited: byStatus("invited"),
    attending: byStatus("attending"),
    attendingSeats,
    maybe: byStatus("maybe"),
    declined: byStatus("declined"),
    waitlist: byStatus("waitlist"),
    checkedIn: byStatus("checked_in"),
    expectedTicketValueNgn,
    note: !events.length
      ? "No reunions yet. Create one for a graduation cohort and invite only alumni who gave consent."
      : "Invites are manual and consent gated. Ticket prices are planning records only, no payment is collected or posted here.",
  };
}

export function reunionInviteMessage(input: {
  schoolName?: string | null;
  event: ReunionEvent;
  alumnusName: string;
}) {
  const when = input.event.time ? `${input.event.date} at ${input.event.time}` : input.event.date;
  const where = [input.event.venue, input.event.city].filter(Boolean).join(", ");
  const price = input.event.ticketPriceNgn > 0
    ? ` Ticket is NGN ${input.event.ticketPriceNgn.toLocaleString("en-NG")} per seat, payable as the school directs.`
    : " Entry is free.";
  const deadline = input.event.rsvpDeadline ? ` Please RSVP by ${input.event.rsvpDeadline}.` : "";
  return `Hello ${input.alumnusName}, you are invited to ${input.event.title}${input.schoolName ? ` at ${input.schoolName}` : ""} on ${when}${where ? `, ${where}` : ""}.${price}${deadline} Reply attending, maybe or declined and we will record it.`;
}

const csvCell = (value: unknown) => {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export type ReunionGuestRow = {
  name: string;
  admissionNo: string;
  graduationYear: number | null;
  status: RsvpStatus;
  guests: number;
  email?: string | null;
  phone?: string | null;
  note?: string | null;
};

export function reunionGuestCsv(event: ReunionEvent, rows: ReunionGuestRow[]) {
  const header = ["Reunion", "Date", "Name", "Admission no", "Graduation year", "RSVP", "Guests", "Seats", "Email", "Phone", "Note"];
  const lines = rows.map(row => [
    event.title, event.date, row.name, row.admissionNo, row.graduationYear ?? "",
    row.status, row.guests, rsvpSeats(row), row.email ?? "", row.phone ?? "", row.note ?? "",
  ].map(csvCell).join(","));
  return [header.join(","), ...lines].join("\n");
}

/** Invite export honours consent: only invite-ready alumni are included. */
export function reunionInviteCsv(
  event: ReunionEvent,
  rows: (ReunionAlumnusLike & { name: string; admissionNo: string; email?: string | null; phone?: string | null })[],
) {
  const selected = rows.filter(row => reunionInviteEligible(event, row).inviteReady);
  const header = ["Reunion", "Date", "Name", "Admission no", "Graduation year", "Email", "Phone"];
  const lines = selected.map(row => [
    event.title, event.date, row.name, row.admissionNo, row.graduationYear ?? "", row.email ?? "", row.phone ?? "",
  ].map(csvCell).join(","));
  return [header.join(","), ...lines].join("\n");
}
