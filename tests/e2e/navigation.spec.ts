import { SECTIONS } from "@/lib/site/sections";

import { addScrollRoom, expect, jumpTo, test } from "./fixtures";

const sectionsNav = (page: import("@playwright/test").Page) =>
  page.getByRole("navigation", { name: "Report sections" });

test.describe("navigation", () => {
  test("the table of contents lists the twelve sections, in config order", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const links = sectionsNav(page).first().getByRole("link");
    expect(
      await links.evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href"))),
    ).toEqual(SECTIONS.map((section) => `#${section.id}`));
    expect(await links.allTextContents()).toEqual(
      SECTIONS.map((section, index) => `${String(index + 1).padStart(2, "0")}${section.label}`),
    );
  });

  test("desktop: the contents sit in a sticky sidebar and there is no menu button", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto("/");
    await expect(sectionsNav(page).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Menu", exact: true })).toBeHidden();

    // Sticky positioning only shows on a page that scrolls, and this page's
    // height is whatever its content makes it.
    await addScrollRoom(page, 2400);
    const panel = page.locator("aside > div");
    const before = (await panel.boundingBox())!;
    expect(Math.abs(before.y)).toBeLessThan(1);

    await jumpTo(page, 400);
    // Without sticky positioning the panel would now be 400px above the viewport.
    const after = (await panel.boundingBox())!;
    expect(Math.abs(after.y)).toBeLessThan(1);
    expect(after.height).toBe(before.height);
  });

  test("desktop, short viewport: the sidebar scrolls within itself, so nothing in it is out of reach", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 480 });
    await page.goto("/");
    const panel = page.locator("aside > div");
    const last = sectionsNav(page)
      .first()
      .getByRole("link", { name: SECTIONS.at(-1)!.label });

    expect(await panel.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
    await expect(last).not.toBeInViewport();

    await panel.hover();
    await page.mouse.wheel(0, 2000);
    await expect(last).toBeInViewport();
    await expect(page.getByRole("switch", { name: "Animations" }).first()).toBeInViewport();

    // The wheel scrolled the sidebar, not the page behind it.
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    expect(Math.abs((await panel.boundingBox())!.y)).toBeLessThan(1);
  });

  test("mobile: a compact top bar and a slide-in menu", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const menu = page.getByRole("button", { name: "Menu", exact: true });
    const bar = page.getByRole("banner");
    await expect(menu).toBeVisible();
    await expect(page.getByRole("button", { name: "Close", exact: true })).toBeHidden();

    // The bar stays at the top of the viewport, menu button in it, after scrolling.
    await addScrollRoom(page, 2400);
    await jumpTo(page, 600);
    expect(Math.abs((await bar.boundingBox())!.y)).toBeLessThan(1);
    await expect(menu).toBeInViewport();
  });

  test("the brand is one link home, named by the words it shows", async ({ page }) => {
    await page.goto("/");
    const brand = page.getByRole("link", { name: /^K4os Threat profile/ }).first();
    await expect(brand).toHaveAttribute("href", "/");
    // The destination is the only part a sighted visitor does not read.
    await expect(brand).toHaveAccessibleName(/^K4os Threat profile — home$/);

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(
      page.getByRole("banner").getByRole("link", { name: /^K4os Threat profile/ }),
    ).toBeVisible();
  });

  test("mobile menu: opens, traps focus, marks the rest inert, closes on Escape and returns focus", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const opener = page.getByRole("button", { name: "Menu", exact: true });
    const dialog = page.getByRole("dialog", { name: "Menu" });

    await opener.click();
    await expect(dialog).toBeVisible();
    await expect(opener).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("button", { name: "Close", exact: true })).toBeFocused();

    // Focus cannot leave the dialog with the keyboard.
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press("Tab");
      expect(
        await page.evaluate(
          () => document.activeElement?.closest("dialog") !== null,
          `Tab press ${i + 1}: focus is inside the dialog`,
        ),
      ).toBe(true);
    }
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press("Shift+Tab");
      expect(await page.evaluate(() => document.activeElement?.closest("dialog") !== null)).toBe(
        true,
      );
    }

    // The page behind the sheet does not take pointer input.
    const behind = await page.evaluate(() => {
      const main = document.querySelector("main");
      const rect = main!.getBoundingClientRect();
      const hit = document.elementFromPoint(rect.left + 20, rect.top + 300);
      return { isMain: main!.contains(hit), tag: hit?.tagName };
    });
    expect(behind.isMain, "a click on the page behind the open menu hits the backdrop").toBe(false);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toHaveAttribute("aria-expanded", "false");
    await expect(opener).toBeFocused();
  });

  test("mobile menu: closes when the backdrop is tapped, and after choosing a section", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const dialog = page.getByRole("dialog", { name: "Menu" });
    const opener = page.getByRole("button", { name: "Menu", exact: true });

    await opener.click();
    await expect(dialog).toBeVisible();
    // The backdrop is the left-hand strip.
    await page.mouse.click(30, 400);
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();

    await opener.click();
    await dialog.getByRole("link", { name: /Motivation/ }).click();
    await expect(dialog).toBeHidden();
    await expect(page).toHaveURL(/#motivation$/);
  });

  test("skip link: the first Tab stops at it, and it moves focus to the content", async ({
    page,
  }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to main content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();

    await page.keyboard.press("Enter");
    await expect(page.locator("#main-content")).toBeFocused();
    await expect(page).toHaveURL(/#main-content$/);
  });

  test("every interactive element meets the 44px tap-target floor", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();

    await page.getByRole("dialog", { name: "Menu" }).evaluate(async (dialog) => {
      await Promise.all(
        dialog.getAnimations({ subtree: true }).map((animation) => animation.finished),
      );
    });

    const offenders = await page.evaluate(() => {
      const MIN = 44;
      const selector =
        "a[href], button, input, select, textarea, [role='switch'], [tabindex]:not([tabindex='-1'])";
      const results: string[] = [];
      for (const element of document.querySelectorAll<HTMLElement>(selector)) {
        const style = getComputedStyle(element);
        if (style.display === "none" || style.visibility === "hidden") continue;
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 && rect.height === 0) continue;
        // Links that sit inside a sentence are exempt (WCAG 2.5.8, "inline").
        if (element.closest("p") && style.textDecorationLine.includes("underline")) continue;
        // The skip link is off-screen until focused.
        if (element.textContent?.trim() === "Skip to main content") continue;
        const tooNarrow = rect.width < MIN;
        const tooShort = rect.height < MIN;
        if (!tooNarrow && !tooShort) continue;
        // A pseudo-element may enlarge the hit area beyond the visual box.
        const after = getComputedStyle(element, "::after");
        const cx = rect.left + rect.width / 2;
        const probes: Array<[number, number]> = [
          [cx, rect.top - (MIN - rect.height) / 2],
          [cx, rect.bottom + (MIN - rect.height) / 2],
        ];
        const enlarged =
          after.content !== "none" &&
          probes.every(([x, y]) => {
            const hit = document.elementFromPoint(x, y);
            return hit !== null && element.contains(hit);
          });
        if (enlarged) continue;
        results.push(
          `${element.tagName.toLowerCase()} "${(element.textContent ?? element.getAttribute("aria-label") ?? "").trim().slice(0, 40)}" is ${Math.round(rect.width)}×${Math.round(rect.height)}`,
        );
      }
      return results;
    });
    expect(offenders).toEqual([]);
  });
});
