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
  const button = page.getByRole("button", { name: "Primary", exact: true }).first();
  await button.hover();
  await button.focus();
  expect(await violations(page)).toEqual([]);
});
