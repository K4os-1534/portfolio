import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

import {
  addressOf,
  collectProblems,
  DARK_BACKGROUND,
  expect,
  test,
  VIEWPORT_WIDTHS,
  horizontalOverflow,
} from "./fixtures";

const EXPECTED_FAMILIES = ["fraunces", "dmSans", "jetBrainsMono"];

test.describe("the document", () => {
  test("sends a strict Content Security Policy and every script carries its nonce", async ({
    page,
  }) => {
    const response = await page.goto("/");
    expect(response).not.toBeNull();
    const csp = response!.headers()["content-security-policy"];
    expect(csp, "the CSP header is present").toBeTruthy();

    const directive = (name: string) =>
      csp!
        .split(";")
        .map((d) => d.trim())
        .find((d) => d.startsWith(`${name} `)) ?? "";

    expect(directive("script-src")).toMatch(
      /^script-src 'self' 'nonce-[A-Za-z0-9+/=_-]+' 'strict-dynamic'$/,
    );
    expect(directive("script-src")).not.toContain("unsafe-inline");
    expect(directive("script-src")).not.toContain("unsafe-eval");
    expect(directive("style-src")).not.toContain("unsafe-inline");
    expect(directive("object-src")).toBe("object-src 'none'");
    expect(directive("frame-src")).toBe("frame-src 'none'");
    expect(directive("frame-ancestors")).toBe("frame-ancestors 'none'");
    expect(directive("base-uri")).toBe("base-uri 'self'");
    expect(directive("form-action")).toBe("form-action 'self'");
    expect(csp).toContain("upgrade-insecure-requests");
    // That directive only makes sense on a secure origin, which is how visitors
    // always get the site; the tests must not quietly fall back to plain HTTP.
    expect(response!.url()).toMatch(/^https:/);
    expect(await page.evaluate(() => window.isSecureContext)).toBe(true);
    expect(await page.evaluate(() => window.crossOriginIsolated)).toBe(true);
    // Pages carry a nonce, so no cache may store them.
    expect(response!.headers()["cache-control"]).toContain("no-store");

    const nonce = /'nonce-([^']+)'/.exec(directive("script-src"))![1]!;
    const scripts = await page.evaluate(() =>
      [...document.scripts].map((script) => ({ src: script.src ?? "", nonce: script.nonce })),
    );
    expect(scripts.length).toBeGreaterThan(5);
    for (const script of scripts) expect(script.nonce, script.src || "inline script").toBe(nonce);

    const stylesheetNonce = await page.evaluate(() =>
      [...document.querySelectorAll('link[rel="stylesheet"]')].map(
        (link) => (link as HTMLLinkElement).nonce,
      ),
    );
    expect(stylesheetNonce).toEqual([nonce]);
    const nextResponse = await page.reload();
    expect(nextResponse!.headers()["content-security-policy"]).not.toContain(nonce);
  });

  test("sends defensive headers on pages, redirects and downloads", async ({ request }) => {
    for (const [path, status] of [
      ["/", 200],
      ["/writeups", 301],
      ["/feed.xml", 410],
      ["/cv", 200],
      ["/missing-route", 404],
    ] as const) {
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(status);
      expect(response.headers(), path).toMatchObject({
        "strict-transport-security": "max-age=63072000; includeSubDomains; preload",
        "x-content-type-options": "nosniff",
        "x-frame-options": "DENY",
        "referrer-policy": "strict-origin-when-cross-origin",
        "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
        "cross-origin-opener-policy": "same-origin",
        "cross-origin-embedder-policy": "require-corp",
        "cross-origin-resource-policy": "same-origin",
      });
    }
  });

  test("loads its fonts from this origin and nothing from a third party", async ({
    page,
    requests,
  }, testInfo) => {
    const origin = testInfo.project.use.baseURL!;
    await page.goto("/blog");
    await expect(page.getByRole("heading", { name: "Cap" })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);

    const loaded = await page.evaluate(() =>
      [...document.fonts].filter((font) => font.status === "loaded").map((font) => font.family),
    );
    for (const family of EXPECTED_FAMILIES) {
      expect(loaded, `${family} is loaded`).toContain(family);
    }

    expect(requests.length).toBeGreaterThan(5);
    expect(requests.filter((url) => !url.startsWith(origin))).toEqual([]);
    expect(requests.some((url) => /fonts\.g(oogleapis|static)\.com/.test(url))).toBe(false);

    // The headings really are set in the serif, not a fallback.
    const family = await page.evaluate(
      () => getComputedStyle(document.querySelector("h1")!).fontFamily,
    );
    expect(family.toLowerCase()).toContain("fraunces");
  });

  test("has one main landmark, one h1 and no skipped heading levels", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("main")).toHaveCount(1);
    await expect(page.getByRole("contentinfo")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);

    const levels = await page.evaluate(() =>
      [...document.querySelector("main")!.querySelectorAll("h1, h2, h3, h4, h5, h6")].map((h) =>
        Number(h.tagName[1]),
      ),
    );
    expect(levels[0]).toBe(1);
    for (let i = 1; i < levels.length; i += 1) {
      expect(levels[i], `heading ${i + 1} does not skip a level`).toBeLessThanOrEqual(
        levels[i - 1]! + 1,
      );
    }
  });

  test("an unknown address is a real 404 with a way home", async ({
    page,
    expectStatus,
  }, testInfo) => {
    const missing = addressOf("/there-is-no-such-page", testInfo.project.use.baseURL);
    expectStatus(missing, 404);
    const response = await page.goto(missing);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("slipped off the desk");
    await expect(page.getByRole("link", { name: "Back to Home" })).toHaveAttribute("href", "/");
    expect(await page.content()).toContain("noindex");
  });

  test("the design gallery is not a route in a production build", async ({
    page,
    expectStatus,
  }, testInfo) => {
    const gallery = addressOf("/design", testInfo.project.use.baseURL);
    expectStatus(gallery, 404);
    const response = await page.goto(gallery);
    expect(response?.status()).toBe(404);
    expect(await page.content()).not.toContain("Design system");
  });

  test("excludes the gallery from crawling", async ({ request }) => {
    const response = await request.get("/robots.txt");
    expect(response.status()).toBe(200);
    expect(await response.text()).toMatch(/^Disallow: \/design$/m);
  });

  test("does not advertise the framework", async ({ page }) => {
    const response = await page.goto("/");
    expect(response!.headers()["x-powered-by"]).toBeUndefined();
  });
});

test.describe("the harness that watches for problems", () => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "only Chromium reports a failed response on the console",
  );

  test("control: a missing sub-resource is reported, and only a declared status is excused", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({ baseURL });
    const page = await context.newPage();
    await page.goto("/");

    const image = addressOf("/no-such-image.png", baseURL);
    const elsewhere = addressOf("/no-such-document.png", baseURL);
    // Four watchers see the same console line; only what each was told differs.
    const excused = collectProblems(page, new Map([[image, 404]]));
    const wrongStatus = collectProblems(page, new Map([[image, 500]]));
    const wrongAddress = collectProblems(page, new Map([[elsewhere, 404]]));
    const undeclared = collectProblems(page);

    await page.evaluate((src) => {
      const img = new Image();
      img.alt = "";
      img.src = src;
      document.body.append(img);
    }, image);

    await expect.poll(() => undeclared.length).toBe(1);
    const line = undeclared[0]!;
    expect(line).toMatch(
      /^console\.error: Failed to load resource: the server responded with a status of 404/,
    );
    expect(excused, "the address and status a test declared").toEqual([]);
    expect(wrongStatus, "the same address, another status").toEqual([line]);
    expect(wrongAddress, "another address, the same status").toEqual([line]);
    await context.close();
  });
});

test.describe("the harness that watches for problems", () => {
  // Nothing here asserts on purpose: the only way this test can fail is the
  // harness itself, which must then report it as a failure. If the harness ever
  // stops failing tests over console errors, this is reported as an unexpected
  // pass. It runs in every browser, so the harness is proven alive in each.
  test.fail("control: a page that logs an error fails its test", async ({ page }) => {
    await page.goto("/");
    await page.evaluate(() => console.error("Deliberate: proving that the harness is watching."));
  });
});

test.describe("at every width, in both themes", () => {
  for (const colorScheme of ["light", "dark"] as const) {
    for (const width of VIEWPORT_WIDTHS) {
      test(`${colorScheme} at ${width}px: no horizontal scroll, content visible`, async ({
        page,
        browserName,
      }, testInfo) => {
        await page.emulateMedia({ colorScheme });
        await page.setViewportSize({ width, height: 900 });
        await page.goto("/");

        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        expect(await horizontalOverflow(page)).toBe(0);
        expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
          colorScheme === "dark" ? DARK_BACKGROUND : "rgb(230, 217, 195)",
        );

        const directory = path.join(testInfo.project.outputDir, "screenshots", browserName);
        mkdirSync(directory, { recursive: true });
        await page.evaluate(() => document.fonts.ready);
        const fold = path.join(directory, `fold-${width}-${colorScheme}`);
        if (browserName === "webkit") {
          // WebKit's Playwright screenshot helper inserts a nonce-less style
          // to synchronize animations. Capture a compositor frame directly.
          let capture!: (data: Buffer) => void;
          const frame = new Promise<Buffer>((resolve) => {
            capture = resolve;
          });
          await page.screencast.start({
            size: { width, height: 900 },
            onFrame: ({ data }) => capture(data),
          });
          try {
            writeFileSync(`${fold}.jpg`, await frame);
          } finally {
            await page.screencast.stop();
          }
        } else {
          await page.screenshot({ path: `${fold}.png` });
          await page.screenshot({
            path: path.join(directory, `full-${width}-${colorScheme}.png`),
            fullPage: true,
          });
        }
      });
    }
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the content is complete, controls that need scripts are hidden, and the system theme applies", async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: "dark", javaScriptEnabled: false });
    const page = await context.newPage();
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hi, I’m K4os.");
    await expect(page.getByRole("link", { name: "See my work" })).toBeVisible();
    await expect(page.locator("#footer")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.classList.contains("js"))).toBe(
      false,
    );
    expect(
      await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("[data-needs-js]")].map(
          (element) => getComputedStyle(element).display,
        ),
      ),
    ).toEqual(expect.arrayContaining(["none"]));

    // The CSS fallback supplies the dark palette without the pre-paint script.
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
      DARK_BACKGROUND,
    );
    await context.close();
  });
});
