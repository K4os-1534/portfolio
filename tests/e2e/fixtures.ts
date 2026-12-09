import { expect, test as base, type Page } from "@playwright/test";

import { MAIN_CONTENT_ID } from "@/lib/site/sections";

/**
 * Test fixtures and helpers shared by the browser suite.
 */

/** Fixtures this file adds on top of Playwright's own. */
interface SiteFixtures {
  /** Every console error, page error and failed request; asserted empty at the end of each test. */
  problems: string[];
  /** Every URL the page asked for; for the "no third party" checks. */
  requests: string[];
  /**
   * Declares that a request for `url` is expected to answer with `status`.
   * Reserve it for the thing a test is about, such as the page that must be
   * missing; see `isDeclaredResourceError`.
   */
  expectStatus: (url: string, status: number) => void;
}

export const LIGHT_BACKGROUND = "rgb(230, 217, 195)"; // --bg, Matcha & Sand
export const DARK_BACKGROUND = "rgb(36, 35, 31)"; // --bg, Matcha Night

export const THEME_KEY = "k4os-theme";
export const MOTION_KEY = "k4os-motion";

/** The widths the brief asks to be verified at, plus the narrowest phones. */
export const VIEWPORT_WIDTHS = [320, 360, 390, 768, 1024, 1280, 1440, 1920] as const;

/**
 * Chromium prints one console error for every response with a failure status,
 * and that includes the page a test asked for on purpose. Such a line is the
 * test's subject rather than a fault, so a test declares the address and the
 * status up front. The declaration is exact: another address, or another
 * status for the same address, is still reported.
 */
export function isDeclaredResourceError(
  text: string,
  url: string,
  declared: ReadonlyMap<string, number>,
): boolean {
  const match = /^Failed to load resource: the server responded with a status of (\d+)/.exec(text);
  if (!match) return false;
  return url !== "" && declared.get(url) === Number(match[1]);
}

/**
 * Records every console error or warning, every uncaught exception and every
 * failed request on `page`, as readable lines. Returns the list, which keeps
 * growing as the page misbehaves.
 */
export function collectProblems(
  page: Page,
  declared: ReadonlyMap<string, number> = new Map(),
): string[] {
  const problems: string[] = [];
  page.on("console", (message) => {
    const type = message.type();
    if (type !== "error" && type !== "warning") return;
    if (isDeclaredResourceError(message.text(), message.location().url, declared)) return;
    problems.push(`console.${type}: ${message.text()}`);
  });
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message}`));
  page.on("requestfailed", (request) => {
    const failure = request.failure()?.errorText ?? "unknown";
    // Navigating away aborts in-flight requests; that is not a fault.
    if (failure.includes("ERR_ABORTED")) return;
    problems.push(`requestfailed: ${request.url()} (${failure})`);
  });
  return problems;
}

const watching = base.extend<{ declaredStatuses: Map<string, number> }>({
  declaredStatuses: [
    async ({}, use) => {
      await use(new Map());
    },
    { scope: "test" },
  ],
});

export const test = watching.extend<SiteFixtures>({
  // Named `provide` rather than Playwright's conventional `use`, which a
  // property this shape makes the React hooks rule mistake for a hook call.
  expectStatus: [
    async ({ declaredStatuses }, provide) => {
      await provide((url: string, status: number) => {
        declaredStatuses.set(url, status);
      });
    },
    { auto: false },
  ],

  /** Every console error, page error and failed request, collected for the whole test. */
  problems: [
    async ({ page, declaredStatuses }, use) => {
      const problems = collectProblems(page, declaredStatuses);
      await use(problems);
      expect(problems, "console errors, page errors and failed requests").toEqual([]);
    },
    { auto: true },
  ],

  /** Origins that were asked for anything, for the "no third party" checks. */
  requests: [
    async ({ page }, use) => {
      const urls: string[] = [];
      page.on("request", (request) => urls.push(request.url()));
      await use(urls);
    },
    { auto: true },
  ],
});

export { expect };

/** The absolute address of a path on the site under test. */
export function addressOf(path: string, baseURL: string | undefined): string {
  if (!baseURL) throw new Error("playwright.config.ts must set a baseURL");
  return new URL(path, baseURL).href;
}

/**
 * Makes the document `height` pixels taller, so that there is room to scroll.
 * How tall a page is depends on its content, while the shell's sticky
 * positioning is only observable on a page that scrolls; this keeps those
 * tests true whatever the home page happens to contain.
 */
export async function addScrollRoom(page: Page, height: number): Promise<void> {
  await page.evaluate(
    ({ px, mainId }) => {
      const spacer = document.createElement("div");
      spacer.setAttribute("aria-hidden", "true");
      spacer.style.height = `${px}px`;
      document.getElementById(mainId)!.append(spacer);
    },
    { px: height, mainId: MAIN_CONTENT_ID },
  );
}

/** Scrolls straight to `top`, past the page's smooth scrolling, and waits for it. */
export async function jumpTo(page: Page, top: number): Promise<void> {
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top);
  await expect.poll(() => page.evaluate(() => Math.round(window.scrollY))).toBe(top);
}

/** Horizontal overflow of the document, in pixels. Must be zero at any width. */
export async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => {
    const root = document.documentElement;
    return Math.max(0, root.scrollWidth - root.clientWidth);
  });
}

export async function htmlAttributes(page: Page): Promise<Record<string, string | null>> {
  return page.evaluate(() => {
    const root = document.documentElement;
    return {
      theme: root.getAttribute("data-theme"),
      themeChoice: root.getAttribute("data-theme-choice"),
      motion: root.getAttribute("data-motion"),
      js: String(root.classList.contains("js")),
    };
  });
}
