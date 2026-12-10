import AxeBuilder from "@axe-core/playwright";

import { addressOf, expect, test } from "../e2e/fixtures";

/**
 * Automated accessibility checks with axe-core, against WCAG 2.0, 2.1 and 2.2
 * level A and AA. axe cannot see everything (focus order, names that make
 * sense, keyboard operability); those are covered by the keyboard tests and
 * the manual pass recorded in the phase report.
 */

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

async function violations(page: import("@playwright/test").Page) {
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  return results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    nodes: violation.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })),
  }));
}

for (const colorScheme of ["light", "dark"] as const) {
  test(`home page, ${colorScheme}: no violations`, async ({ page }) => {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    expect(await violations(page)).toEqual([]);
  });

  test(`not-found page, ${colorScheme}: no violations`, async ({
    page,
    expectStatus,
  }, testInfo) => {
    await page.emulateMedia({ colorScheme });
    const missing = addressOf("/no-such-page", testInfo.project.use.baseURL);
    expectStatus(missing, 404);
    await page.goto(missing);
    expect(await violations(page)).toEqual([]);
  });
}

test("open mobile menu: no violations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.getByRole("dialog", { name: "Menu" }).waitFor();
  expect(await violations(page)).toEqual([]);
});

test("focused and hovered states keep enough contrast", async ({ page }) => {
  await page.goto("/");
  const button = page.getByRole("link", { name: /Download Full Dossier/ });
  await button.hover();
  await button.focus();
  expect(await violations(page)).toEqual([]);
});

test("the first reveal frame keeps text contrast", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.addInitScript(() => {
    const observer = new MutationObserver((records) => {
      for (const { target } of records) {
        if (!(target instanceof Element) || !target.matches("[data-revealed]")) continue;
        for (const animation of target.getAnimations()) {
          animation.pause();
          animation.currentTime = 0;
        }
      }
    });
    observer.observe(document, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-revealed"],
    });
  });
  await page.goto("/");
  const profile = page.locator("#profile > header");
  await profile.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await expect(profile).toHaveAttribute("data-revealed", "");
  await expect
    .poll(() =>
      profile.evaluate((element) =>
        element
          .getAnimations()
          .some((animation) => animation.playState === "paused" && animation.currentTime === 0),
      ),
    )
    .toBe(true);
  expect(await violations(page)).toEqual([]);
});

test.describe("dossier viewport matrix", () => {
  for (const colorScheme of ["light", "dark"] as const) {
    for (const width of [320, 360, 390, 768, 1024, 1280, 1440, 1920]) {
      test(`${width}px in ${colorScheme}`, async ({ page, browserName }) => {
        test.skip(
          browserName !== "chromium",
          "The baseline axe suite covers all three engines. The full width matrix runs in Chromium.",
        );
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/");
        expect(await violations(page)).toEqual([]);
      });
    }
  }
});

for (const route of [
  "/credentials",
  "/blog",
  "/security",
  "/tools/field-index",
  "/tools/contact-sheet",
  "/campaigns/paper-trail",
  "/blog/reading-contact-sheets",
  "/blog/notes-that-travel",
  "/blog/after-the-ctf",
]) {
  test(`linked page ${route} has accessible content in both themes`, async ({ page }) => {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(route);
      expect(await violations(page)).toEqual([]);
    }
  });
}
