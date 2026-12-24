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
    await page.screenshot({ path: `test-results/school-os-operations-plus-${width}.png`, fullPage: true });
  });
}
