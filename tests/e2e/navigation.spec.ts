import { test, expect } from "./fixtures";

test.describe("navigation accessibility", () => {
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
