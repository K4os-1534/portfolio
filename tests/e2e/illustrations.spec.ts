import { expect, test } from "./fixtures";

test("the room uses the matching layout and palette and fits a normal desktop viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const visibleArt = page.locator("[data-room-format]:visible > svg[data-room-layer]");
  await expect(visibleArt).toHaveCount(2);
  for (const layer of ["back", "desk"]) {
    await expect(
      page.locator(`[data-room-format="wide"] svg[data-room-layer="${layer}"]`),
    ).toBeVisible();
  }
  const wall = page.locator('[data-room-format]:visible [data-room-layer="back"] stop').first();
  const lightFill = await wall.evaluate((element) => getComputedStyle(element).stopColor);
  await expect
    .poll(() => page.evaluate(() => document.documentElement.scrollHeight))
    .toBeLessThanOrEqual(900);

  await page.getByRole("button", { name: "Dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect
    .poll(() => wall.evaluate((element) => getComputedStyle(element).stopColor))
    .not.toBe(lightFill);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const layer of ["back", "desk"]) {
    const art = page.locator(`[data-room-format="portrait"] svg[data-room-layer="${layer}"]`);
    await expect(art).toBeVisible();
    await expect(art).toHaveAttribute("aria-hidden", "true");
  }
  await expect(page.getByRole("heading", { name: "Hi, I’m K4os." })).toBeVisible();
  await expect(page.getByRole("link", { name: "See my work" })).toBeVisible();
  await expect(page.locator("[data-room-chat-slot]")).toBeHidden();
});

test("catalog artwork is decorative and its cards keep their original destinations", async ({
  page,
}) => {
  await page.goto("/work");
  for (const name of ["tool-terminal", "tool-lens", "project", "skill-mapping", "skill-evidence"]) {
    await expect(page.locator(`svg[data-illustration="${name}"]`).first()).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  }
  await expect(page.getByRole("link", { name: "Open Contact Sheet" })).toHaveAttribute(
    "href",
    "/work/tools/contact-sheet",
  );
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await nav.getByRole("link", { name: "Credentials" }).click();
  await expect(page.locator('[data-illustration="cpts"]')).toBeVisible();
  await page
    .getByRole("button", { name: "Verify Certified Penetration Testing Specialist" })
    .click();
  await expect(page.getByRole("dialog", { name: "Verification link pending" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open HTB verifier" })).toBeVisible();
  await page.keyboard.press("Escape");
  await nav.getByRole("link", { name: "Writeups" }).click();
  await expect(page.locator('[data-illustration="writeup-terminal"]')).toBeVisible();
  await expect(page.getByRole("link", { name: /Read on blog: Cap/ })).toHaveAttribute(
    "target",
    "_blank",
  );
});

test("the portrait room remains visible without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    colorScheme: "dark",
    viewport: { width: 390, height: 844 },
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Hi, I’m K4os." })).toBeVisible();
    const art = page.locator('[data-room-format="portrait"]:visible svg[data-room-layer]');
    await expect(art).toHaveCount(2);
    await expect(
      page.locator('[data-room-moving="portrait"] [data-room-prop="sakura"]'),
    ).toBeVisible();
    await expect(page.locator("[data-room-steam]")).toBeVisible();
    await expect(page.locator("[data-petal]:visible")).toHaveCount(0);
    await expect(page.getByRole("link", { name: "See my work" })).toBeVisible();
  } finally {
    await context.close();
  }
});
