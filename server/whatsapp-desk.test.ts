import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { canMarkQueueItem, consentState, deskSummary, normalizeWhatsappPhone, queueDecision, renderWhatsappTemplate, whatsappLink } from "../shared/whatsappDeskCore";

describe("WhatsApp desk core", () => {
  it("normalises Nigerian numbers for wa.me and rejects bad numbers", () => {
    expect(normalizeWhatsappPhone("0803 123 4567")).toBe("2348031234567");
    expect(normalizeWhatsappPhone("+234 803 123 4567")).toBe("2348031234567");
    expect(normalizeWhatsappPhone("2348031234567")).toBe("2348031234567");
    expect(normalizeWhatsappPhone("12345")).toBeNull();
    expect(normalizeWhatsappPhone("")).toBeNull();
    expect(normalizeWhatsappPhone(null)).toBeNull();
    expect(whatsappLink("08031234567", "Hello parent")).toBe("https://wa.me/2348031234567?text=Hello%20parent");
    expect(whatsappLink("bad", "Hello")).toBeNull();
  });

  it("renders fee, result, absence and closing templates with school facts", () => {
    expect(renderWhatsappTemplate("fee_reminder", { guardian: "Ada", school: "Bright School", student: "Tobi Ade", amount: "NGN 25,000" })).toContain("NGN 25,000 is outstanding for Tobi Ade");
    expect(renderWhatsappTemplate("result_ready", { guardian: "Ada", school: "Bright School", student: "Tobi Ade" })).toContain("results for Tobi Ade are ready");
    expect(renderWhatsappTemplate("absence_alert", { guardian: "Ada", school: "Bright School", student: "Tobi Ade" })).toContain("marked absent today");
    expect(renderWhatsappTemplate("closing_notice", { guardian: "Ada", school: "Bright School", student: "Tobi Ade", detail: "Friday 19 December" })).toContain("closes for the term on Friday 19 December");
  });

  it("queues only consented parents with a valid phone and no duplicate waiting", () => {
    expect(queueDecision({ consent: "consented", phone: "08031234567", alreadyQueued: false })).toEqual({ queue: true });
    expect(queueDecision({ consent: "opted_out", phone: "08031234567", alreadyQueued: false })).toEqual({ queue: false, reason: "opted_out" });
    expect(queueDecision({ consent: "not_recorded", phone: "08031234567", alreadyQueued: false })).toEqual({ queue: false, reason: "no_consent" });
    expect(queueDecision({ consent: "consented", phone: "123", alreadyQueued: false })).toEqual({ queue: false, reason: "no_valid_phone" });
    expect(queueDecision({ consent: "consented", phone: "08031234567", alreadyQueued: true })).toEqual({ queue: false, reason: "already_queued" });
    expect(consentState(null)).toBe("not_recorded");
    expect(consentState({ consent: true, optedOut: true })).toBe("opted_out");
  });

  it("only queued items can be marked sent or skipped, and summary counts honestly", () => {
    expect(canMarkQueueItem("queued", "sent_manual")).toBe(true);
    expect(canMarkQueueItem("sent_manual", "skipped")).toBe(false);
    const summary = deskSummary({
      guardians: [
        { consent: "consented", phone: "08031234567" },
        { consent: "opted_out", phone: "08031234568" },
        { consent: "not_recorded", phone: null },
      ],
      queue: [{ status: "queued" }, { status: "sent_manual" }, { status: "skipped" }],
    });
    expect(summary).toMatchObject({ guardians: 3, consented: 1, optedOut: 1, noConsent: 1, noValidPhone: 1, queued: 1, sentManual: 1, skipped: 1 });
  });

  it("desk sits in Communications for staff, manual first, with consent and mark sent controls", () => {
    const desk = readFileSync(new URL("../client/src/components/WhatsAppDesk.tsx", import.meta.url), "utf8");
    const home = readFileSync(new URL("../client/src/pages/Home.tsx", import.meta.url), "utf8");
    expect(home).toContain("<WhatsAppDesk schoolId={schoolId} />");
    expect(desk).toContain("Parent WhatsApp desk");
    expect(desk).toContain("Nothing sends automatically");
    expect(desk).toContain("Record consent");
    expect(desk).toContain("Open WhatsApp");
    expect(desk).toContain("Mark sent");
    expect(desk).toContain("Delivery log");
  });
});
