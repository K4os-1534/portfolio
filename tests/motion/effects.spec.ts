import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const sky = (page: Page) => page.locator("[data-sky]");
const switchFor = (page: Page) => page.getByRole("switch", { name: "Animations" }).first();
const widthList = [320, 360, 390, 768, 1024, 1280, 1440, 1920];
const loops = [
  ["[data-sky-cloud=near]", "cloud-drift"],
  ["[data-sky-cloud=far]", "cloud-drift"],
  ["[data-sky-cloud=extra]", "cloud-drift"],
  ["[data-sky-rays]", "dappled-light"],
  ["[data-ambient=avatar]", "frame-breath"],
  ["[data-steam]", "cup-steam"],
  ["[data-cat-breath]", "cat-breath"],
  ["[data-cat-zzz]", "cat-dream"],
] as const;

async function hideTab(page: Page, hidden: boolean) {
  await page.evaluate((hidden) => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: hidden ? "hidden" : "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
}

test("ambient loops follow viewport, tab, theme and the persistent switch", async ({ page }) => {
  await page.clock.setFixedTime(new Date(2026, 11, 10, 10));
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/?sky=night");
  await expect(sky(page)).toHaveAttribute("data-sky", "morning");
  for (const [selector, animation] of loops) {
    const layer = page.locator(selector).first();
    await layer.evaluate((element) => {
      element.closest("[data-ambient]")?.scrollIntoView({ block: "center", behavior: "instant" });
    });
    await expect(layer).toHaveCSS("animation-name", animation);
    await expect(layer).toHaveCSS("animation-play-state", "running");
    await hideTab(page, true);
    await expect(layer).toHaveCSS("animation-play-state", "paused");
    await hideTab(page, false);
    await expect(layer).toHaveCSS("animation-play-state", "running");
  }
  await expect(page.locator("[data-sky-cloud=near]")).toHaveCSS("animation-play-state", "paused");
  await expect(sky(page)).not.toHaveAttribute("data-canvas-running");
  await sky(page).scrollIntoViewIfNeeded();
  await expect(sky(page)).toHaveAttribute("data-canvas-running", "");
  await expect(sky(page)).toHaveAttribute("data-particle-count", "11");
  await expect(sky(page)).toHaveAttribute("data-firefly-count", "0");
  await expect(sky(page)).toHaveAttribute("data-rain-count", "0");
  await hideTab(page, true);
  await expect(sky(page)).not.toHaveAttribute("data-canvas-running");
  await hideTab(page, false);
  await expect(sky(page)).toHaveAttribute("data-canvas-running", "");
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "no-preference" });
  await expect(sky(page)).toHaveAttribute("data-firefly-count", "5");
  await expect(sky(page)).toHaveAttribute("data-rain-count", "4");
  await expect(sky(page)).toHaveAttribute("data-particle-count", "17");
  await switchFor(page).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(sky(page)).not.toHaveAttribute("data-canvas-running");
  for (const [selector] of loops)
    await expect(page.locator(selector).first()).toHaveCSS("animation-play-state", "paused");
  await page.reload();
  await sky(page).scrollIntoViewIfNeeded();
  await expect(sky(page)).not.toHaveAttribute("data-canvas-running");
  await switchFor(page).click();
  await sky(page).scrollIntoViewIfNeeded();
  await expect(sky(page)).toHaveAttribute("data-canvas-running", "");
});

test("title plays once past first paint and reduced motion skips it", async ({ browser }) => {
  const context = await browser.newContext({
    reducedMotion: "no-preference",
    ignoreHTTPSErrors: true,
  });
  try {
    await context.addInitScript(() => {
      document.addEventListener("animationstart", (event) => {
        if (event.animationName !== "episode-title") return;
        document.documentElement.dataset.titleStarts = String(
          Number(document.documentElement.dataset.titleStarts ?? 0) + 1,
        );
      });
    });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-title-starts", "1");
    await expect(page.getByRole("heading", { name: "K4os: Red Team Operator" })).toBeVisible();
    await expect(page.locator("[data-title-card]")).toHaveCSS("pointer-events", "none");
    await expect(page.locator("[data-title-card]")).not.toHaveAttribute("data-title-active");
    await page.reload();
    await expect(sky(page)).toHaveAttribute("data-particle-count", /\d/);
    await expect(page.locator("html")).not.toHaveAttribute("data-title-starts");
  } finally {
    await context.close();
  }
  const reduced = await browser.newContext({ reducedMotion: "reduce", ignoreHTTPSErrors: true });
  try {
    const page = await reduced.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(sky(page)).toHaveAttribute("data-particle-count", /\d/);
    expect(await page.evaluate(() => sessionStorage.getItem("k4os-title-card"))).toBeNull();
    await expect(page.locator("[data-title-card]")).not.toHaveAttribute("data-title-active");
    await expect(page.locator("[data-revealed]")).toHaveCount(0);
  } finally {
    await reduced.close();
  }
});

test("reveals, hover lift, pencil line, cursor and exactly two sparkles follow the preference", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "light" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("[data-motion-visible]")).toHaveAttribute(
    "data-motion-visible",
    "true",
  );
  const title = page.locator("#off-duty > header");
  await expect(title).not.toHaveAttribute("data-revealed");
  await title.scrollIntoViewIfNeeded();
  await expect(title).toHaveAttribute("data-revealed", "");
  await expect(title).toHaveCSS("opacity", "1");
  await sky(page).scrollIntoViewIfNeeded();
  await title.scrollIntoViewIfNeeded();
  await expect(title).toHaveCSS("opacity", "1");
  expect(
    await title.evaluate(
      (element) => element.getAnimations().filter((item) => item.playState === "running").length,
    ),
  ).toBe(0);

  const card = page.locator("#profile [data-hover-card]").first();
  await card.hover();
  await expect(card).toHaveCSS("translate", "0px -3px");
  await expect(page.locator("[data-cursor-light]")).toHaveAttribute("data-cursor-active", "");
  const link = page.getByRole("link", { name: "CPTS verification" });
  await link.hover();
  await expect
    .poll(() => link.evaluate((item) => getComputedStyle(item, "::after").transform))
    .toMatch(/^matrix\(1,/);
  const buttons = page.locator("[data-sparkle]");
  await expect(buttons).toHaveCount(2);
  for (const button of await buttons.all()) {
    await button.hover();
    await expect
      .poll(() => button.evaluate((item) => getComputedStyle(item, "::before").animationName))
      .toBe("button-sparkle");
    await hideTab(page, true);
    await expect
      .poll(() => button.evaluate((item) => getComputedStyle(item, "::before").animationPlayState))
      .toBe("paused");
    await expect(page.locator("[data-cursor-light]")).not.toHaveAttribute("data-cursor-active");
    await hideTab(page, false);
  }
  await switchFor(page).click();
  await card.hover();
  await expect(card).toHaveCSS("translate", "none");
  await expect(page.locator("[data-cursor-light]")).not.toHaveAttribute("data-cursor-active");
  await buttons.first().hover();
  expect(
    await buttons.first().evaluate((item) => getComputedStyle(item, "::before").animationName),
  ).toBe("none");
  await expect(page.getByRole("heading", { name: "K4os: Red Team Operator" })).toBeVisible();
});

test("night sky stars stay decorative and rain and fireflies only show in dark mode", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 880 });
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "dark" });
  await page.clock.setFixedTime(new Date(2026, 11, 10, 23));
  await page.goto("/");
  await sky(page).scrollIntoViewIfNeeded();
  await expect(sky(page)).toHaveAttribute("data-sky", "night");
  await expect(sky(page).locator("[data-sky-stars]")).toHaveCSS("animation-play-state", "running");
  await expect(sky(page).locator("[data-sky-rays]")).toBeHidden();
  await expect(sky(page).locator("[data-sky-cloud=extra]")).toBeHidden();
  await expect(sky(page)).toHaveAttribute("data-particle-count", "8");
  await page.mouse.move(180, 240);
  await expect(page.locator("[data-cursor-light]")).not.toHaveAttribute("data-cursor-active");
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "dark" });
  await expect(sky(page).locator("[data-sky-stars]")).toHaveCSS("animation-play-state", "paused");
  await expect(sky(page)).not.toHaveAttribute("data-canvas-running");
  await page.emulateMedia({ reducedMotion: "no-preference", colorScheme: "light" });
  await expect(sky(page)).toHaveAttribute("data-particle-count", "5");
  await expect(sky(page)).toHaveAttribute("data-firefly-count", "0");
  await expect(sky(page)).toHaveAttribute("data-rain-count", "0");
});

test("a wide touch viewport also uses the compact scene", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1024, height: 850 },
    hasTouch: true,
    colorScheme: "dark",
    ignoreHTTPSErrors: true,
  });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await sky(page).scrollIntoViewIfNeeded();
    await expect(sky(page)).toHaveAttribute("data-canvas-running", "");
    const coarse = await page.evaluate(() => matchMedia("(pointer: coarse)").matches);
    test.skip(!coarse, "This engine does not expose a coarse pointer for this desktop context.");
    expect(Number(await sky(page).getAttribute("data-particle-count"))).toBeLessThanOrEqual(8);
    await expect(page.locator("[data-sky-cloud=extra]")).toBeHidden();
    await page.mouse.move(300, 300);
    await expect(page.locator("[data-cursor-light]")).not.toHaveAttribute("data-cursor-active");
  } finally {
    await context.close();
  }
});

for (const color of ["light", "dark"] as const)
  for (const width of widthList) {
    test(`${color} ${width}px responds to system reduction and the toggle`, async ({
      page,
      browserName,
    }, info) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: color, reducedMotion: "no-preference" });
      await page.goto("/");
      const band = sky(page);
      await band.scrollIntoViewIfNeeded();
      await expect(band).toHaveAttribute("data-canvas-running", "");
      await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
      const motionEnabled = Number(await band.getAttribute("data-particle-count"));
      expect(motionEnabled).toBeLessThanOrEqual(width < 768 ? 8 : 17);
      await expect(page.locator("[data-title-card]")).not.toHaveAttribute("data-title-active");
      if (browserName === "chromium")
        await page.screenshot({
          path: path.join(info.project.outputDir, "frames", `${color}-${width}-on.png`),
        });
      await page.emulateMedia({ colorScheme: color, reducedMotion: "reduce" });
      await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
      await expect(band).not.toHaveAttribute("data-canvas-running");
      await expect(band.locator("[data-sky-cloud=near]")).toHaveCSS(
        "animation-play-state",
        "paused",
      );
      await expect(page.getByRole("heading", { name: "K4os: Red Team Operator" })).toBeVisible();
      if (browserName === "chromium")
        await page.screenshot({
          path: path.join(info.project.outputDir, "frames", `${color}-${width}-reduced.png`),
        });
      await page.emulateMedia({ colorScheme: color, reducedMotion: "no-preference" });
      await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
      await switchFor(page).click();
      await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
      await expect(band).not.toHaveAttribute("data-canvas-running");
    });
  }

test("the sky remains static and the complete report visible without script", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false, ignoreHTTPSErrors: true });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("main section[id]")).toHaveCount(12);
    await expect(sky(page)).toHaveAttribute("data-sky", "morning");
    await expect(sky(page)).not.toHaveAttribute("data-canvas-running");
    await expect(page.locator("[data-title-card]")).toHaveCSS("opacity", "0");
    await expect(page.getByRole("heading", { name: "K4os: Red Team Operator" })).toBeVisible();
  } finally {
    await context.close();
  }
});
