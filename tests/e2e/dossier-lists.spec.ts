import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DossierSections, ReportCards } from "@/components/sections/dossier";
import { sampleData, type Dossier } from "@/lib/content/sample-data";
import { test, expect, horizontalOverflow } from "./fixtures";

// Stress the static server output without mutating a tree owned by hydrated React.
test.use({ javaScriptEnabled: false });

function populate<T>(items: T[], count: number, change: (i: number) => Partial<T>) {
  return Array.from({ length: count }, (_, i) => ({ ...items[i % items.length]!, ...change(i) }));
}
for (const count of [0, 1, 100]) {
  test(`server-rendered record lists fit a narrow viewport with ${count} entries`, async ({
    page,
    request,
  }) => {
    const name = "LongUnbrokenRecordName".repeat(5);
    const data: Dossier = {
      skills: populate(sampleData.skills, count, (i) => ({
        name: name + i,
        tactic: name + Math.floor(i / 2),
      })),
      tools: populate(sampleData.tools, count, (i) => ({ name: name + i, slug: "tool-" + i })),
      campaigns: populate(sampleData.campaigns, count, (i) => ({
        title: name + i,
        slug: "case-" + i,
      })),
      certifications: populate(sampleData.certifications, count, (i) => ({ name: name + i })),
      posts: populate(sampleData.posts, count, (i) => ({ title: name + i, slug: "report-" + i })),
      ctf_events: populate(sampleData.ctf_events, count, (i) => ({ name: name + i })),
      timeline_events: populate(sampleData.timeline_events, count, (i) => ({
        title: name + i,
        sort_order: i,
      })),
    };
    await page.setViewportSize({ width: 320, height: 760 });
    // Build an isolated static document with the same root font classes and
    // production stylesheet as the homepage. React never owns this fixture.
    const response = await request.get("/");
    const html = await response.text();
    const root = html.match(/<html\b[^>]*>/)?.[0];
    const stylesheet = html.match(/<link\b[^>]*rel="stylesheet"[^>]*>/)?.[0];
    expect(root).toBeTruthy();
    expect(stylesheet).toBeTruthy();
    const content = renderToStaticMarkup(createElement(DossierSections, { data }));
    await page.route("**/dossier-list-fixture", (route) =>
      route.fulfill({
        contentType: "text/html; charset=utf-8",
        headers: { "Content-Security-Policy": response.headers()["content-security-policy"]! },
        body: `<!doctype html>${root}<head>${stylesheet}<meta name="viewport" content="width=device-width,initial-scale=1"></head><body><main class="container-page">${content}</main></body></html>`,
      }),
    );
    await page.goto("/dossier-list-fixture");
    for (const id of ["toolset", "campaigns", "credentials", "timeline"])
      await expect(page.locator(`#${id} ul > li`)).toHaveCount(count);
    await expect(page.locator("#intel li")).toHaveCount(Math.min(count, 3));
    await expect(page.locator("#capabilities h3")).toHaveCount(Math.ceil(count / 2));
    for (const [id, empty] of [
      ["toolset", "No tools"],
      ["campaigns", "No campaigns"],
      ["credentials", "No CTF"],
      ["timeline", "No timeline"],
      ["intel", "No reports"],
      ["capabilities", "No skills"],
    ]) {
      if (!count) await expect(page.locator("#" + id)).toContainText(empty!);
    }
    expect(await horizontalOverflow(page)).toBe(0);
    const archive = renderToStaticMarkup(createElement(ReportCards, { data, all: true }));
    await page.locator("#intel").evaluate((el, html) => {
      el.innerHTML = html;
    }, archive);
    await expect(page.locator("#intel li")).toHaveCount(count);
    expect(await horizontalOverflow(page)).toBe(0);
  });
}
