import type { Page } from "@playwright/test";

import { expect, test, DARK_BACKGROUND, LIGHT_BACKGROUND, MOTION_KEY, THEME_KEY } from "./fixtures";

/**
 * The theme switch appears twice on a wide screen (sidebar and footer) and
 * once on a narrow one (footer). Every test drives the first on screen.
 */
const themeButton = (page: Page, name: "Light" | "Dark" | "System") =>
  page.getByRole("button", { name: `${name} theme`, exact: true }).first();

const motionSwitch = (page: Page) => page.getByRole("switch", { name: "Animations" }).first();

/**
 * Installs a recorder that notes every change of the page background, once
 * styles have applied. A theme flash — the wrong colour painted for even one
 * frame — shows up as a second distinct colour in the sequence.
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
    await expect(page.locator("[data-motion-visible]")).toHaveAttribute(
      "data-motion-visible",
      "true",
    );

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

  test("the three-way toggle changes the theme, highlights the choice and persists it", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const root = page.locator("html");

    await expect(root).toHaveAttribute("data-theme", "light");
    await expect(themeButton(page, "System")).toHaveAttribute("aria-pressed", "true");

    await themeButton(page, "Dark").click();
    await expect(root).toHaveAttribute("data-theme", "dark");
    await expect(root).toHaveAttribute("data-theme-choice", "dark");
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_KEY)).toBe("dark");
    await expect(themeButton(page, "Dark")).toHaveAttribute("aria-pressed", "true");
    await expect(themeButton(page, "System")).toHaveAttribute("aria-pressed", "false");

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
    await themeButton(page, "System").click();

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
    await expect(themeButton(page, "Dark")).toHaveAttribute("aria-pressed", "true");
    await other.close();
  });

  test("every toggle on the page agrees with the theme", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await themeButton(page, "Dark").click();

    const groups = page.getByRole("group", { name: "Colour theme" });
    await expect(groups.first()).toBeVisible();
    for (const group of await groups.all()) {
      await expect(group.getByRole("button", { name: "Dark theme", exact: true })).toHaveAttribute(
        "aria-pressed",
        "true",
      );
    }
  });
});

test.describe("animations toggle", () => {
  test("defaults to the system preference: reduced motion means off", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(motionSwitch(page)).toHaveAttribute("aria-checked", "false");
    await expect(motionSwitch(page)).toHaveText(/off/);
    await context.close();
  });

  test("defaults to on when the system does not ask for reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expect(motionSwitch(page)).toHaveAttribute("aria-checked", "true");
  });

  test("the switch turns animations off and on, and persists", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const toggle = motionSwitch(page);

    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
    await expect(toggle).toHaveAttribute("aria-checked", "false");
    expect(await page.evaluate((key) => localStorage.getItem(key), MOTION_KEY)).toBe("off");

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "off");

    await toggle.click();
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
    await expect(toggle).toHaveAttribute("aria-checked", "true");
  });

  test("an explicit choice wins over the system preference", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await motionSwitch(page).click();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  });

  test("with animations off, transitions end immediately; with them on, they take time", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const button = page.getByRole("link", { name: /Download Full Dossier/ });

    const duration = () => button.evaluate((el) => getComputedStyle(el).transitionDuration);
    expect(await duration()).not.toBe("0s");

    await motionSwitch(page).click();
    await expect.poll(duration).toBe("0s");
  });
});
