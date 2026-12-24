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

test("phone sign in click stays on auth page, not landing", async ({ page }) => {
  await page.route("**/api/trpc/**", async route => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ result: { data: { json: null } } }]),
    });
  });
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const signIn = page.getByRole("link", { name: "Sign in", exact: true }).last();
  await signIn.scrollIntoViewIfNeeded();
  await expect(signIn).toBeVisible();
  await expect(signIn).toHaveAttribute("href", "/app");
  await signIn.click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole("heading", { name: "Sign in to NSOS School OS." })).toBeVisible();
  await expect(page.getByRole("button", { name: /Continue with Google/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: /school should not run on memory/i })).toHaveCount(0);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThan(4);
  const googleBox = await page.getByRole("button", { name: /Continue with Google/ }).boundingBox();
  expect(googleBox).not.toBeNull();
  expect(googleBox!.y).toBeLessThan(844);
  await page.screenshot({ path: "test-results/school-os-signin-phone.png", fullPage: true });
});

test("start page sign in goes to app, not landing", async ({ page }) => {
  await page.route("**/api/trpc/**", async route => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([{ result: { data: { json: null } } }]),
    });
  });
  await page.goto("/start");
  const signIn = page.getByRole("link", { name: "Sign in", exact: true });
  await expect(signIn).toHaveAttribute("href", "/app");
  await signIn.click();
  await expect(page).toHaveURL(/\/app$/);
  await expect(page.getByRole("button", { name: /Continue with Google/ })).toBeVisible();
});
