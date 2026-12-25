import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test(`development gallery in ${colorScheme}`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    const response = await page.goto("/design");
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Design system");
    await page.evaluate(() => document.fonts.ready);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((n) => n.target) })),
    ).toEqual([]);
  });
}

test("gallery controls respond and the dialog restores keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 860 });
  const response = await page.goto("/design");
  expect(response?.ok()).toBe(true);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);

  const primary = page.getByRole("button", { name: "primary", exact: true });
  await primary.click();
  await expect(page.getByText("Selected primary.")).toBeVisible();
  const tools = page.getByRole("button", { name: "Tools", exact: true });
  await tools.click();
  await expect(tools).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Showing tools examples.")).toBeVisible();

  const evidence = page.getByRole("button", { name: "Evidence", exact: true });
  await evidence.focus();
  await expect(evidence).toHaveAccessibleDescription(/local practice exercise/);
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();

  const trigger = page.getByRole("button", { name: "Open example dialog" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Preview a dialog" });
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole("button", { name: "Close dialog" });
  await expect(close).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(close).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await close.click();
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("avatar has source layers and standalone brand assets resolve", async ({ page, request }) => {
  await page.goto("/design");
  const trace = page.getByRole("img", { name: "K4os avatar vector trace", exact: true });
  for (const layer of ["head", "outline", "eyes", "pupils", "blush", "stripes", "body"]) {
    expect(await trace.locator(`[data-avatar-layer="${layer}"]`).count()).toBeGreaterThan(0);
  }
  for (const asset of [
    "/brand/k4os-avatar.svg",
    "/brand/paper-grain.png",
    "/brand/paper-grain-dark.png",
    "/icon1.png",
    "/icon2.png",
    "/apple-icon.png",
    "/opengraph-image.png",
  ]) {
    const response = await request.get(asset);
    expect(response.ok(), asset).toBe(true);
    expect(response.headers()["content-type"], asset).toMatch(/^image\//);
  }
});

test("the illustration gallery renders each standalone prop and catalog sample", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/design");
  const illustrations = page.getByRole("region", { name: "Illustrations" });
  await expect(illustrations.locator("figure")).toHaveCount(27);
  await expect(illustrations.locator("svg[data-illustration]")).toHaveCount(19);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  const preview = await request.get("/opengraph-image.png");
  expect(preview.ok()).toBe(true);
  expect(preview.headers()["content-type"]).toContain("image/png");
});
