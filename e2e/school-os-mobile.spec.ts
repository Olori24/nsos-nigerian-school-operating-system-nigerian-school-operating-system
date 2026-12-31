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
  await expect(page.getByRole("heading", { name: "Sign in to NSOS." })).toBeVisible();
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

for (const width of [320, 360, 390, 430, 540, 768, 1280]) {
  test(`header no overlap or overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
    await page.goto("/");
    const signIn = page.getByRole("link", { name: "Sign in", exact: true }).first();
    const book = page.getByRole("link", { name: "Book a walkthrough", exact: true }).first();
    const brand = page.getByRole("link", { name: "NSOS, Nigeria School Operating System, home" });
    const app = page.getByRole("button", { name: "Download NSOS app" });
    const brandName = page.getByTestId("brand-name");
    await expect(signIn).toBeVisible();
    await expect(book).toBeVisible();
    await expect(app).toBeVisible();
    await expect(brandName).toHaveText("NSOS");
    const boxes = await Promise.all([brand.boundingBox(), brandName.boundingBox(), app.boundingBox(), signIn.boundingBox(), book.boundingBox()]);
    expect(boxes.every(Boolean)).toBeTruthy();
    const [b, n, a, s, k] = boxes as NonNullable<typeof boxes[number]>[];
    expect(b.x).toBeGreaterThanOrEqual(0);
    expect(n.x + n.width).toBeLessThanOrEqual(b.x + b.width + 1);
    expect(b.x + b.width).toBeLessThanOrEqual(a.x + 1);
    expect(a.x + a.width).toBeLessThanOrEqual(s.x + 1);
    expect(s.x + s.width).toBeLessThanOrEqual(k.x + 1);
    expect(k.x + k.width).toBeLessThanOrEqual(width + 1);
    expect(s.height).toBeGreaterThanOrEqual(44);
    const heroLines = page.locator("h1 > span");
    await expect(heroLines).toHaveCount(3);
    for (let i = 0; i < 3; i++) {
      const text = (await heroLines.nth(i).innerText()).trim();
      expect(text.split(/\s+/).length, `hero line ${i + 1}: ${text}`).toBeGreaterThan(1);
      const box = await heroLines.nth(i).boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(0);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      // Block box can fit while glyphs clip: measure actual text range.
      const range = await heroLines.nth(i).evaluate(el => {
        const r = document.createRange(); r.selectNodeContents(el);
        const rect = r.getBoundingClientRect();
        return { left: rect.left, right: rect.right, width: rect.width };
      });
      expect(range.left, `hero line ${i + 1} left at ${width}`).toBeGreaterThanOrEqual(0);
      expect(range.right, `hero line ${i + 1} right ${range.right} at ${width}`).toBeLessThanOrEqual(width - 8);
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
    await page.screenshot({ path: `test-results/school-os-header-hero-${width}.png` });
  });
}

test("download app button opens install guidance on phone and desktop", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Download NSOS app" }).click();
  await expect(page.getByLabel("Install NSOS")).toBeVisible();
  await expect(page.getByText("Download NSOS")).toBeVisible();
  await page.screenshot({ path: "test-results/school-os-install-phone.png" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.getByLabel("Install NSOS")).toBeVisible();
  await page.screenshot({ path: "test-results/school-os-install-desktop.png" });
});

test("manifest is installable metadata", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.ok()).toBeTruthy();
  const manifest = await res.json();
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.some((i: any) => i.sizes === "192x192" && i.purpose === "maskable")).toBeTruthy();
  expect(manifest.icons.some((i: any) => i.sizes === "512x512" && i.purpose === "maskable")).toBeTruthy();
  expect(manifest.shortcuts.length).toBeGreaterThanOrEqual(2);
});
