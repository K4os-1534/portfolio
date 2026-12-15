import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "@playwright/test";
import { ToolGrid } from "@/components/sections/tool-grid";
import { CredentialWall } from "@/components/sections/credential-wall";
import { sampleData } from "@/lib/content/sample-data";
import type { Credential } from "@/lib/site/credentials";

test.use({ javaScriptEnabled: false });

for (const count of [0, 1, 100]) {
  test(`secondary grids render ${count} rows at 320px`, async ({ request, page }) => {
    const value = "LongUnbrokenPortfolioTitle".repeat(6);
    const credentials: Credential[] = Array.from({ length: count }, (_, i) => ({
      id: String(i),
      name: value + i,
      issuer: "Sample",
      kind: "ctf",
      sample: true,
      year: 2026,
      event: "Sample event",
      platform: null,
      rank: null,
      image: null,
      alt: null,
      verify: null,
    }));
    const tools = Array.from({ length: count }, (_, i) => ({
      ...sampleData.tools[0]!,
      slug: "sample-" + i,
      name: value + i,
    }));
    const markup = await request.get("/");
    const html = await markup.text();
    const root = html.match(/<html\b[^>]*>/)?.[0];
    const stylesheet = html.match(/<link\b[^>]*rel="stylesheet"[^>]*>/)?.[0];
    expect(root).toBeTruthy();
    expect(stylesheet).toBeTruthy();
    const toolHtml = renderToStaticMarkup(createElement(ToolGrid, { tools }));
    const credentialHtml = renderToStaticMarkup(
      createElement(CredentialWall, { rows: credentials }),
    );
    await page.route("**/secondary-grid-check", (route) =>
      route.fulfill({
        headers: { "Content-Security-Policy": markup.headers()["content-security-policy"]! },
        contentType: "text/html; charset=utf-8",
        body: `<!doctype html>${root}<head>${stylesheet}<meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main class="container-page wrap-anywhere"><section id="tools">${toolHtml}</section><section id="certificates">${credentialHtml}</section></main></body></html>`,
      }),
    );
    await page.setViewportSize({ width: 320, height: 900 });
    await page.goto("/secondary-grid-check");
    await expect(page.locator("#tools li")).toHaveCount(count);
    await expect(page.locator("#certificates li")).toHaveCount(count);
    if (count === 0) {
      await expect(page.locator("#tools [data-empty-state]")).toContainText("No tools yet");
      await expect(page.locator("#certificates")).toContainText(
        "No CTF certificates have been published.",
      );
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  });
}
