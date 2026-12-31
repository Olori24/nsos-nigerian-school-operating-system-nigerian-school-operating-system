import { afterEach, describe, expect, it, vi } from "vitest";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.resetModules();
});

describe("NSOS lead Resend event integration", () => {
  it("sends the lead-created event through Resend", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_lead_key");
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({ id: "evt_test_123" }), { status: 202, headers: { "Content-Type": "application/json" } }));
    globalThis.fetch = fetchMock;
    const { sendNsosLeadEvent } = await import("./resendLead");
    await expect(sendNsosLeadEvent({ email:"test@example.com", firstName:"NSOS Delivery Test", schoolName:"NSOS", leadSource:"nsos.top/start", consent:true })).resolves.toEqual({ eventId:"evt_test_123" });
    expect(JSON.parse(String(fetchMock.mock.calls[0]![1]?.body))).toEqual({
      event:"nsos.lead.created", email:"test@example.com",
      payload:{ first_name:"NSOS Delivery Test", school_name:"NSOS", lead_source:"nsos.top/start", consent:true }
    });
  });

  it("carries walkthrough callback details for a ready school", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_lead_key");
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({ id: "evt_walk_123" }), { status: 202, headers: { "Content-Type": "application/json" } }));
    globalThis.fetch = fetchMock;
    const { sendNsosLeadEvent } = await import("./resendLead");
    await sendNsosLeadEvent({ email:"owner@school.edu.ng", firstName:"Ada", fullName:"Ada Owner", whatsapp:"08030000000", schoolName:"Ada Academy", role:"Proprietor", pupilCount:"100 to 300", biggestPain:"Fees owing", bestTime:"Morning", leadSource:"nsos.top/start", consent:true });
    expect(JSON.parse(String(fetchMock.mock.calls[0]![1]?.body)).payload).toEqual({
      first_name:"Ada", full_name:"Ada Owner", whatsapp_number:"08030000000",
      school_name:"Ada Academy", role:"Proprietor", pupil_count:"100 to 300",
      biggest_pain:"Fees owing", best_time_to_talk:"Morning",
      lead_source:"nsos.top/start", consent:true
    });
  });

  it("falls back to a team email when the key cannot send events", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_lead_key");
    vi.stubEnv("AUTH_EMAIL_FROM", "NSOS <onboarding@resend.dev>");
    const fetchMock = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(JSON.stringify({ message: "This API key is restricted to only send emails" }), { status: 403, headers: { "Content-Type": "application/json" } }))
      .mockResolvedValueOnce(new Response(JSON.stringify({ id: "email_test_123" }), { status: 200, headers: { "Content-Type": "application/json" } }));
    globalThis.fetch = fetchMock;
    const { sendNsosLeadEvent } = await import("./resendLead");
    await expect(sendNsosLeadEvent({ email:"owner@school.edu.ng", firstName:"Ada", fullName:"Ada Owner", whatsapp:"08030000000", schoolName:"Ada Academy", role:"Proprietor", pupilCount:"100 to 300", biggestPain:"Fees owing", bestTime:"Morning", leadSource:"nsos.top/start", consent:true })).resolves.toEqual({ eventId:"email_test_123" });
    expect(String(fetchMock.mock.calls[1]![0])).toBe("https://api.resend.com/emails");
    const body = JSON.parse(String(fetchMock.mock.calls[1]![1]?.body));
    expect(body.to).toBe("bakande11@gmail.com");
    expect(body.reply_to).toBe("owner@school.edu.ng");
    expect(body.subject).toContain("Ada Academy");
    expect(body.text).toContain("WhatsApp: 08030000000");
    expect(body.text).toContain("Biggest pain: Fees owing");
  });

  it("sends a high-intent event for an explicit walkthrough request", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_lead_key");
    const fetchMock = vi.fn<typeof fetch>(async () => new Response(JSON.stringify({ id: "evt_intent_123" }), { status: 202, headers: { "Content-Type": "application/json" } }));
    globalThis.fetch = fetchMock;
    const { sendNsosHighIntentEvent } = await import("./resendLead");
    await expect(sendNsosHighIntentEvent({ email:"test@example.com", action:"walkthrough_requested" })).resolves.toEqual({ eventId:"evt_intent_123" });
    expect(JSON.parse(String(fetchMock.mock.calls[0]![1]?.body))).toEqual({
      event:"nsos.lead.high_intent", email:"test@example.com",
      payload:{ intent_action:"walkthrough_requested", intent_source:"nsos.top/start" }
    });
  });
});
