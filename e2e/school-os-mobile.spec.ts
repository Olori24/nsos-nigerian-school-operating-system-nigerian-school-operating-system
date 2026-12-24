import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 }, isMobile: true });

test("landing is calm, accessible and overflow free on phone", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /calm center|school should not run/i })).toBeVisible();
  await expect(page.getByRole("link", { name: "Skip to main content" })).toHaveCount(1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.screenshot({ path: "test-results/school-os-landing-phone.png", fullPage: true });
  expect(errors.filter(error => !error.includes("favicon"))).toEqual([]);
});

test("start route keeps primary action reachable on phone", async ({ page }) => {
  await page.goto("/start");
  await expect(page.locator("main")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.screenshot({ path: "test-results/school-os-start-phone.png", fullPage: true });
});
