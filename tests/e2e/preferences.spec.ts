import type { Page } from "@playwright/test";

import { expect, test, DARK_BACKGROUND, LIGHT_BACKGROUND, MOTION_KEY, THEME_KEY } from "./fixtures";

const themeButton = (page: Page, name: "Light" | "Dark") =>
  page.getByRole("button", { name: `Switch to ${name.toLowerCase()} theme`, exact: true });

const roomPause = (page: Page) => page.locator("[data-room-pause]");

test("scrollbars follow the theme and smooth scrolling respects reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.goto("/work");
  const root = page.locator("html");
  const thumb = () =>
    root.evaluate((html) =>
      CSS.supports("selector(::-webkit-scrollbar)")
        ? getComputedStyle(html, "::-webkit-scrollbar-thumb").backgroundColor
        : getComputedStyle(html).scrollbarColor,
    );
  await expect(root).toHaveCSS("scroll-behavior", "smooth");
  await expect.poll(thumb).toMatch(/^rgb\((168, 72, 63|151, 63, 55)\)/);
  await themeButton(page, "Dark").click();
  await expect.poll(thumb).toMatch(/^rgb\((201, 105, 94|213, 121, 109)\)/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(root).toHaveCSS("scroll-behavior", "auto");
});

/**
 * Installs a recorder that notes every change of the page background, once
 * styles have applied. A flash of the wrong theme, even for one frame,
 * shows up as a second distinct colour in the sequence.
 */
async function recordBackground(context: import("@playwright/test").BrowserContext) {
  await context.addInitScript(() => {
    const w = window as unknown as {
      __bgSeen: string[];
      __themeSeen: string[];
      __stop: () => void;
    };
    w.__bgSeen = [];
    w.__themeSeen = [];
    const styled = () => {
      const body = document.body;
      return body !== null && getComputedStyle(body).backgroundColor !== "rgba(0, 0, 0, 0)";
    };
    let running = true;
    const sample = () => {
      if (document.body) {
        const theme = document.documentElement.getAttribute("data-theme") ?? "none";
        if (w.__themeSeen.at(-1) !== theme) w.__themeSeen.push(theme);
      }
      if (styled()) {
        const color = getComputedStyle(document.body).backgroundColor;
        if (w.__bgSeen.at(-1) !== color) w.__bgSeen.push(color);
      }
      if (running) requestAnimationFrame(sample);
    };
    w.__stop = () => {
      running = false;
    };
    requestAnimationFrame(sample);
  });
}

async function readRecording(page: import("@playwright/test").Page) {
  return page.evaluate(async () => {
    const w = window as unknown as {
      __bgSeen: string[];
      __themeSeen: string[];
      __stop: () => void;
    };
    // Give the recorder every frame up to the load event, plus a little more.
    await new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
    });
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    w.__stop();
    return { backgrounds: [...w.__bgSeen], themes: [...w.__themeSeen] };
  });
}

test.describe("theme", () => {
  test("a visitor who chose dark never sees the light theme", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "light" });
    await context.addInitScript((key) => window.localStorage.setItem(key, "dark"), THEME_KEY);
    await recordBackground(context);
    const page = await context.newPage();
    await page.goto("/");

    const { backgrounds, themes } = await readRecording(page);
    expect(backgrounds, "background colours painted in order").toEqual([DARK_BACKGROUND]);
    expect(themes, "theme attribute, from the first frame").toEqual(["dark"]);
    await context.close();
  });

  test("a visitor on a dark system with no choice gets dark from the first frame", async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: "dark" });
    await recordBackground(context);
    const page = await context.newPage();
    await page.goto("/");

    const { backgrounds, themes } = await readRecording(page);
    expect(backgrounds).toEqual([DARK_BACKGROUND]);
    expect(themes).toEqual(["dark"]);
    await context.close();
  });

  test("a visitor who chose light never sees dark, even on a dark system", async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: "dark" });
    await context.addInitScript((key) => window.localStorage.setItem(key, "light"), THEME_KEY);
    await recordBackground(context);
    const page = await context.newPage();
    await page.goto("/");

    const { backgrounds } = await readRecording(page);
    expect(backgrounds).toEqual([LIGHT_BACKGROUND]);
    await context.close();
  });

  test("control: the recorder does catch a one-frame flash", async ({ browser }) => {
    // Without this passing, the three tests above would prove nothing.
    const context = await browser.newContext({ colorScheme: "light" });
    await context.addInitScript((key) => window.localStorage.setItem(key, "dark"), THEME_KEY);
    await recordBackground(context);
    const page = await context.newPage();
    await page.goto("/");
    await expect(themeButton(page, "Light")).toBeVisible();

    // Inject one frame after hydration so startup effects cannot overwrite the control.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) => {
          requestAnimationFrame(() => {
            document.documentElement.setAttribute("data-theme", "light");
            requestAnimationFrame(() => {
              document.documentElement.setAttribute("data-theme", "dark");
              resolve();
            });
          });
        }),
    );

    const { backgrounds } = await readRecording(page);
    expect(backgrounds).toEqual([DARK_BACKGROUND, LIGHT_BACKGROUND, DARK_BACKGROUND]);
    await context.close();
  });

  test("the theme button changes its action and persists the selection", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const root = page.locator("html");

    await expect(root).toHaveAttribute("data-theme", "light");
    await expect(themeButton(page, "Dark")).toBeVisible();

    await themeButton(page, "Dark").click();
    await expect(root).toHaveAttribute("data-theme", "dark");
    await expect(root).toHaveAttribute("data-theme-choice", "dark");
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe("dark");
    await expect(themeButton(page, "Light")).toBeVisible();

    await page.reload();
    await expect(root).toHaveAttribute("data-theme", "dark");

    await themeButton(page, "Light").click();
    await expect(root).toHaveAttribute("data-theme", "light");
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe("light");
  });

  test("system mode follows the operating system live, an explicit choice ignores it", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    await themeButton(page, "Dark").click();
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  });

  test("a change in one tab reaches the others", async ({ page, context }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const other = await context.newPage();
    await other.emulateMedia({ colorScheme: "light" });
    await other.goto("/");

    await themeButton(other, "Dark").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(themeButton(page, "Light")).toBeVisible();
    await other.close();
  });

  test("one navbar switch works on mobile without opening a menu", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/work");
    await expect(page.locator("[data-theme-switch]")).toHaveCount(1);
    await expect(page.getByRole("button", { name: /system theme/i })).toHaveCount(0);
    await expect(page.locator("[data-room-pause], [role=switch]")).toHaveCount(0);
    await themeButton(page, "Dark").click();
    await expect(themeButton(page, "Light")).toBeVisible();
  });
});

test.describe("reduced motion", () => {
  test("defaults to the system preference: reduced motion means off", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(roomPause(page)).toHaveCount(0);
    await context.close();
  });

  test("defaults to on when the system does not ask for reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expect(roomPause(page)).toHaveCount(0);
  });

  test("system motion changes work even with an old saved pause", async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, "off"), MOTION_KEY);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  });

  test("with animations off, transitions end immediately; with them on, they take time", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const button = page.getByRole("banner").getByRole("link", { name: "Download CV", exact: true });

    const duration = () => button.evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(await duration()).not.toBe("0s");

    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(duration).toBe("0s");
  });
});
