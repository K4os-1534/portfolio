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

  await page.getByRole("button", { name: "Switch to dark theme" }).click();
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

test("the desk spans short desktops and portrait screens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const room = page.locator("[data-room-hero]");
  const desk = room.locator('[data-room-layer="desk"]:visible');
  for (const [width, height] of [
    [1280, 768],
    [768, 1024],
    [320, 740],
  ] as const) {
    await page.setViewportSize({ width, height });
    const bounds = await room.boundingBox();
    const painted = await desk.boundingBox();
    expect(painted!.width).toBeCloseTo(bounds!.width, 0);
    expect(painted!.y + painted!.height).toBeCloseTo(bounds!.y + bounds!.height, 0);
  }
});

test("catalog artwork is decorative and its cards keep their original destinations", async ({
  page,
}) => {
  await page.goto("/work");
  await expect(page.locator("[data-petal-field]")).toHaveCount(0);
  await expect(page.locator("[data-confidence]").first().locator("span")).toHaveCount(5);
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
  await nav.getByRole("link", { name: "Blog" }).click();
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

test("the painted lamp is a keyboard switch and resets on theme or system changes", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/");
  const lamp = page.getByRole("button", { name: "Desk lamp" });
  const bulb = page.locator("[data-room-format]:visible [data-lamp-bulb]");
  await expect(lamp).toHaveAttribute("aria-pressed", "false");
  await expect(bulb).toHaveCSS("opacity", "0");
  await lamp.focus();
  await lamp.press("Space");
  await expect(lamp).toBeFocused();
  await expect(bulb).toHaveCSS("opacity", "1");
  await expect(bulb).toHaveCSS("transition-duration", "0s");
  await lamp.press("Enter");
  await expect(bulb).toHaveCSS("opacity", "0");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(lamp).toHaveAttribute("aria-pressed", "true");
  await expect(bulb).toHaveCSS("opacity", "1");
  await lamp.click();
  await expect(bulb).toHaveCSS("opacity", "0");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(lamp).toHaveAttribute("aria-pressed", "false");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(bulb).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(bulb).toHaveCSS("opacity", "0");
});

test("the shade responds to touch in the portrait room", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 320, height: 740 },
    hasTouch: true,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  try {
    await page.goto("/");
    const lamp = page.getByRole("button", { name: "Desk lamp" });
    const box = await lamp.boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    const bulb = page.locator("[data-room-format]:visible [data-lamp-bulb]");
    const target = await bulb.boundingBox();
    await page.touchscreen.tap(target!.x + target!.width / 2, target!.y + target!.height / 2);
    await expect(lamp).toHaveAttribute("aria-pressed", "true");
    await expect(bulb).toHaveCSS("opacity", "1");
    await lamp.tap();
    await expect(lamp).toHaveAttribute("aria-pressed", "false");
  } finally {
    await page.close();
  }
});
