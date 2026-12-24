import { expect, test, type Page } from "@playwright/test";

// Synthetic signed-in proof: every tRPC call is mocked in the browser with
// invented school data. No real account, school, or provider is touched.
function valueFor(procedure: string): unknown {
  const school = { id: 1, name: "Synthetic Bright School", shortCode: "SBS", state: "Lagos", operatingType: "school" };
  switch (procedure) {
    case "auth.me": return { id: 7, name: "Synthetic Owner", email: "owner@example.com", role: "user", avatarUrl: null };
    case "nsos.schools.list": return [{ ...school, role: "owner" }];
    case "nsos.schools.context": return { school, role: "owner", sessions: [], terms: [{ id: 1, name: "First Term", isCurrent: true }] };
    case "nsos.dashboard.summary": return { activeStudents: 120, activeStaff: 14, pendingAdmissions: 3, invoiced: 1000000, collected: 700000, outstanding: 300000, attendanceRate: 94, latestApplications: [], latestAnnouncements: [] };
    case "nsos.trust.morning": return { collectionRate: 70, absentToday: 2, parentQueueOpen: 1, funnel: { conversionToEnrolled: 40 }, decisions: [] };
    case "nsos.academics.list": return { sessions: [], terms: [{ id: 1, name: "First Term" }], classes: [{ id: 1, name: "Primary 4" }], subjects: [{ id: 1, name: "Mathematics" }], classSubjects: [], timetable: [], lessonPlans: [] };
    case "nsos.finance.list": return { feeStructures: [], invoices: [], payments: [], bankAccounts: [] };
    case "nsos.staff.operations": return { leaves: [], payroll: [], notes: [], departments: [], duties: [] };
    case "nsos.results.list": return { assessments: [], scores: [], publications: [] };
    case "nsos.attendance.absenceAlerts": return { queue: [] };
    case "nsos.adminControl.overview": return {
      directory: [
        { userId: 7, membershipId: 1, name: "Synthetic Owner", email: "owner@example.com", platformRole: "user", schoolRole: "owner", status: "active", signupAt: "2026-12-01T09:00:00Z", membershipAt: "2026-12-01T09:00:00Z", lastLoginAt: "2026-12-24T10:00:00Z", activeToday: true, activeWeek: true, activeMonth: true, dormant30: false, activeSessions: 1 },
        { userId: 8, membershipId: 2, name: "Synthetic Teacher", email: "teacher@example.com", platformRole: "user", schoolRole: "teacher", status: "active", signupAt: "2026-12-02T09:00:00Z", membershipAt: "2026-12-02T09:00:00Z", lastLoginAt: "2026-12-20T10:00:00Z", activeToday: false, activeWeek: true, activeMonth: true, dormant30: false, activeSessions: 0 },
      ],
      metrics: { users: 2, activeToday: 1, activeWeek: 2, activeMonth: 2, dormant30: 0, suspended: 0, invoiced: 1000000, collected: 700000, refunded: 50000, netCollected: 650000, failedPayments: 1, openErrors: 1 },
      failedPayments: [{ id: "invoice:9", kind: "school_invoice", label: "INV-SYN-9", status: "overdue", amount: 300000, occurredAt: "2026-12-24T09:00:00Z" }],
      payments: [{ id: 3, invoiceId: 9, receiptNo: "RCPT-SYN-3", amount: 200000, method: "bank_transfer", reference: "SYN-REF", paidOn: "2026-12-20", refunded: 50000 }],
      refunds: [{ recordId: "refund-syn-1", paymentId: 3, invoiceId: 9, receiptNo: "RCPT-SYN-3", amount: 50000, status: "recorded_manual", providerPayout: false }],
      usage: { totalEvents: 5, mostUsed: [{ feature: "directory", count: 3, lastUsedAt: "2026-12-24T10:00:00Z" }, { feature: "refunds", count: 2, lastUsedAt: "2026-12-24T10:00:00Z" }], recent: [] },
      errors: [{ id: "job:44", source: "automation", title: "Synthetic failed job", detail: "timeout", occurredAt: "2026-12-24T08:00:00Z", status: "open" }],
      notifications: [{ id: 1, channel: "in_app", audience: "everyone", subject: "Synthetic term update", status: "sent", recipientCount: 2, createdAt: "2026-12-24T08:00:00Z", sentAt: "2026-12-24T08:00:00Z" }],
      broadcasts: [], supportConsents: [{ recordId: "support-syn-1", targetUserId: 8, status: "requested", expiresAt: null }], supportViews: [], deletions: [],
      audit: [{ id: 1, actorUserId: 7, eventType: "admin_broadcast_created", targetType: "message_log", targetId: "1", occurredAt: "2026-12-24T08:00:00Z" }],
      gates: { refunds: "Manual refund record only. No provider payout is made or claimed.", broadcast: "In-app publishes now. External channels queue honestly.", supportView: "Read only with consent, expiry, banner and audit. Never login as the user.", deletion: "Approved identity anonymisation only for a user in this school alone.", directory: "School scoped directory." },
    };
    case "nsos.adminControl.recordUsage": return { recordId: "usage-syn-1", feature: "admin_control" };
    case "nsos.ops.overview": return { byKind: { support_ticket: 1, campus: 1 }, records: [], gates: {} };
    case "nsos.ops.groupSummary": return { campuses: [{ campusId: "c1", name: "Main Campus", taggedRecords: 2 }], institution: { students: 120, invoiced: 1000000, collected: 700000, attendanceRecords: 300 } };
    case "nsos.ops.list": return [{ kind: "support_ticket", recordId: "t1", payload: { title: "Synthetic help request", priority: "high", status: "open" }, updatedAt: "2026-12-24T00:00:00Z", actorUserId: 7 }];
    case "nsos.operations.commandCenter": return { nextAction: null, migrations: { students: { completed: 1 }, staff: { completed: 1 }, academics: { completed: 1 } }, communications: { readyChannels: 1, channels: [{ channel: "in_app", configured: true }], email: { managedSenderNeedsVerification: false, status: "ready", failedCount: 0 } }, onboarding: { completionPercent: 80 } };
    case "nsos.onboarding.status": return { completionPercent: 80, steps: [] };
    default:
      if (procedure.endsWith(".list") || procedure.endsWith(".history")) return [];
      return {};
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
  test(`operations plus workbench synthetic signed in at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    await mockApi(page);
    await page.goto("/app");
    if (width < 600) {
      await page.getByRole("button", { name: "Open navigation" }).click();
    }
    await page.getByRole("button", { name: "Operations Plus" }).first().click();
    await expect(page.getByRole("heading", { name: "Operations Plus" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Admin Control" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "User directory, signup and last login" })).toBeVisible();
    await expect(page.getByText("Synthetic Teacher")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Failed payments and refunds" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Most used feature" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Error inbox" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Notifications and broadcast" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Safe read only support view" })).toBeVisible();
    await page.getByLabel("Search user directory").fill("teacher@example.com");
    await expect(page.getByText("Synthetic Teacher")).toBeVisible();
    await expect(page.getByText("WhatsApp and SMS queue with consent")).toBeVisible();
    await expect(page.getByText("Offline queue on this device")).toBeVisible();
    await expect(page.getByText("CBT internal mock")).toBeVisible();
    await expect(page.getByText("Pickup PIN and photo custody")).toBeVisible();
    await expect(page.getByText("Restore drill proof")).toBeVisible();
    await expect(page.getByText("Synthetic help request")).toBeVisible();
    // Offline queue interaction persists on device.
    await page.getByLabel("Offline entity").fill("class-4-today");
    await page.getByRole("button", { name: "Queue attendance" }).click();
    await expect(page.getByText(/attendance · class-4-today/)).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `test-results/school-os-admin-control-${width}.png`, fullPage: true });
  });
}
