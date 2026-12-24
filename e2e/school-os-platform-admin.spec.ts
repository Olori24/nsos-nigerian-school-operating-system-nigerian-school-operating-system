import { expect, test, type Page } from "@playwright/test";

// Synthetic platform owner proof. Every tRPC call is mocked with invented
// schools and users. No real account, school, payment or provider is touched.
function valueFor(procedure: string): unknown {
  switch (procedure) {
    case "auth.me": return { id: 1, name: "Synthetic Platform Owner", email: "owner@example.com", role: "admin", avatarUrl: null };
    case "nsos.platformAdmin.recordUsage": return { recorded: true, recordId: "usage-platform-1", feature: "platform_admin" };
    case "nsos.platformAdmin.overview": return {
      generatedAt: "2026-12-24T22:45:00Z",
      schools: [
        { id: 1, name: "Synthetic Bright School", shortCode: "SBS", state: "Lagos", operatingType: "school", createdAt: "2026-12-01T09:00:00Z", users: 2, activeMemberships: 2, suspendedMemberships: 0, subscriptionStatus: "active", schoolFeesInvoiced: 1000000, schoolFeesCollected: 700000, platformInvoiced: 120000, platformCollected: 120000, failedPayments: 1, openErrors: 1 },
        { id: 2, name: "Synthetic River Academy", shortCode: "SRA", state: "Oyo", operatingType: "school", createdAt: "2026-12-03T09:00:00Z", users: 1, activeMemberships: 1, suspendedMemberships: 1, subscriptionStatus: "payment_due", schoolFeesInvoiced: 500000, schoolFeesCollected: 250000, platformInvoiced: 60000, platformCollected: 0, failedPayments: 2, openErrors: 0 },
      ],
      directory: [
        { userId: 1, name: "Synthetic Platform Owner", email: "owner@example.com", platformRole: "admin", loginMethod: "google", signupAt: "2026-11-01T09:00:00Z", lastLoginAt: "2026-12-24T22:40:00Z", activeToday: true, activeWeek: true, activeMonth: true, dormant30: false, activeSessions: 1, memberships: [{ membershipId: 1, schoolId: 1, schoolName: "Synthetic Bright School", role: "owner", status: "active", membershipAt: "2026-12-01T09:00:00Z" }] },
        { userId: 8, name: "Synthetic Teacher", email: "teacher@example.com", platformRole: "user", loginMethod: "google", signupAt: "2026-12-02T09:00:00Z", lastLoginAt: "2026-12-20T10:00:00Z", activeToday: false, activeWeek: true, activeMonth: true, dormant30: false, activeSessions: 0, memberships: [{ membershipId: 2, schoolId: 1, schoolName: "Synthetic Bright School", role: "teacher", status: "active", membershipAt: "2026-12-02T09:00:00Z" }, { membershipId: 3, schoolId: 2, schoolName: "Synthetic River Academy", role: "staff", status: "suspended", membershipAt: "2026-12-04T09:00:00Z" }] },
      ],
      metrics: { schools: 2, users: 2, memberships: 3, activeToday: 1, activeWeek: 2, activeMonth: 2, dormant30: 0, suspendedMemberships: 1, activeSubscriptions: 1, paymentDueSubscriptions: 1, schoolFeesInvoiced: 1500000, schoolFeesCollected: 950000, platformInvoiced: 180000, platformCollected: 120000, refunded: 50000, netSchoolFeesCollected: 900000, totalInvoiced: 1680000, totalCollected: 1070000, failedPayments: 3, openErrors: 1 },
      failedPayments: [{ id: "invoice:9", schoolId: 1, schoolName: "Synthetic Bright School", kind: "school_invoice", label: "INV-SYN-9", status: "overdue", amount: 300000, occurredAt: "2026-12-24T09:00:00Z" }],
      payments: [{ id: 3, schoolId: 1, schoolName: "Synthetic Bright School", invoiceId: 9, receiptNo: "RCPT-SYN-3", amount: 200000, method: "bank_transfer", reference: "SYN-REF", paidOn: "2026-12-20", refunded: 50000 }],
      platformBilling: [],
      refunds: [{ recordId: "refund-syn-1", schoolId: 1, schoolName: "Synthetic Bright School", paymentId: 3, invoiceId: 9, receiptNo: "RCPT-SYN-3", amount: 50000, status: "recorded_manual", providerPayout: false }],
      usage: { totalEvents: 6, mostUsed: [{ feature: "platform_admin", count: 3, lastUsedAt: "2026-12-24T22:40:00Z" }, { feature: "directory", count: 3, lastUsedAt: "2026-12-24T22:00:00Z" }], recent: [] },
      errors: [{ id: "job:44", schoolId: 1, schoolName: "Synthetic Bright School", source: "automation", title: "Synthetic failed job", detail: "timeout", occurredAt: "2026-12-24T08:00:00Z", status: "open" }],
      notifications: [{ id: 1, schoolId: 1, schoolName: "Synthetic Bright School", channel: "in_app", audience: "everyone", subject: "Synthetic term update", status: "sent", recipientCount: 2, createdAt: "2026-12-24T08:00:00Z", sentAt: "2026-12-24T08:00:00Z" }],
      broadcasts: [],
      supportConsents: [{ recordId: "support-syn-1", schoolId: 1, schoolName: "Synthetic Bright School", targetUserId: 8, status: "requested", expiresAt: null }],
      supportViews: [],
      deletions: [],
      audit: [{ id: 1, schoolId: 1, schoolName: "Synthetic Bright School", actorUserId: 1, eventType: "platform_admin_user_banned", targetType: "user", targetId: "8", occurredAt: "2026-12-24T08:00:00Z" }],
      gates: {
        access: "Configured platform owner only. Every platform admin route checks the owner account on the server.",
        refunds: "Manual refund record only. No provider payout is made or claimed.",
        broadcast: "In-app publishes now in each selected school. External channels queue honestly.",
        supportView: "Read only with consent, expiry, banner and audit. Never login as the user.",
        deletion: "Approved identity anonymisation only for a user in one school alone.",
        ban: "Ban suspends memberships and revokes sessions. Owner memberships are skipped.",
        revenue: "School fees and NSOS platform billing are shown separately, then totalled.",
      },
    };
    default: return {};
  }
}

async function mockApi(page: Page) {
  await page.route("**/api/trpc/**", async route => {
    const url = new URL(route.request().url());
    const procedures = decodeURIComponent(url.pathname.replace("/api/trpc/", "")).split(",").filter(Boolean);
    const body = procedures.map(p => ({ result: { data: { json: valueFor(p) } } }));
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  });
}

for (const width of [390, 1280]) {
  test(`platform admin centre synthetic owner at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    await mockApi(page);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "Platform Admin" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Control the whole School System" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "All schools" })).toBeVisible();
    await expect(page.locator("#schools").getByText("Synthetic River Academy")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Every user, signup and last login" })).toBeVisible();
    await page.getByLabel("Search every user").fill("teacher@example.com");
    await expect(page.locator("#users").getByText("Synthetic Teacher")).toBeVisible();
    await expect(page.getByRole("button", { name: "Ban everywhere" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Revenue, failed payments and refunds" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Most used feature" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Error logs" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Send notifications" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Safe read only support view" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Audit trail" })).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `test-results/school-os-platform-admin-${width}.png`, fullPage: true });
  });
}
