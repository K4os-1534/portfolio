import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type APIRequestContext } from "@playwright/test";
import type { Database } from "@/supabase/types/database";

const db = createClient<Database>("http://127.0.0.1:54321", process.env.PHASE4_DB_SERVICE!, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const auth = { Authorization: "Bearer " + process.env.PHASE4_TEST_SECRET };
const prefix = "phase4-verify";
const ids = ["fc340000-0000-0000-0000-000000000001", "fc340000-0000-0000-0000-000000000002"];
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aigAAAABJRU5ErkJggg==",
  "base64",
);
const paths = [prefix + "/first.png", prefix + "/second.png"];
const cvObject = prefix + "/approved.pdf";
const cvBytes = readFileSync("app/cv/sample-dossier.pdf");

function okay<T>(result: { error: unknown; data: T }): NonNullable<T> {
  expect(result.error).toBeNull();
  return result.data!;
}
async function refresh(request: APIRequestContext) {
  expect((await request.post("/api/revalidate", { headers: auth })).status()).toBe(204);
}
test.beforeAll(async ({ request }) => {
  okay(
    await db.storage
      .from("portfolio-cv")
      .upload(cvObject, cvBytes, { contentType: "application/pdf", upsert: true }),
  );
  for (const path of paths)
    okay(
      await db.storage
        .from("portfolio-public")
        .upload(path, png, { contentType: "image/png", upsert: true }),
    );
  okay(
    await db.from("certifications").upsert(
      ids.map((id, index) => ({
        id,
        name: index === 0 ? "SAMPLE · Lantern Cup" : "SAMPLE · Paper Cup",
        issuer: "Fixture organizer",
        kind: "ctf",
        image_path: paths[index],
        image_alt: index === 0 ? "Sample Lantern certificate" : "Sample Paper certificate",
        event: index === 0 ? "Lantern Night" : "Paper Morning",
        event_year: 2025 + index,
        rank: 2 - index,
        platform: index === 0 ? "Lantern platform" : "Paper platform",
        verify_url: "https://example.com/verify",
        is_public: true,
        is_sample: true,
      })),
    ),
  );
  await refresh(request);
});
test.afterAll(async ({ request }) => {
  okay(await db.storage.from("portfolio-cv").remove([cvObject]));
  okay(await db.from("certifications").delete().in("id", ids));
  okay(await db.storage.from("portfolio-public").remove(paths));
  await refresh(request);
});

test("filter, search, sort and empty state use the published certificate records", async ({
  page,
}) => {
  await page.goto("/credentials");
  await expect(
    page.getByRole("heading", { name: "Certified Penetration Testing Specialist" }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Open HTB verifier" })).toHaveAttribute(
    "href",
    "https://www.hackthebox.com/certificates",
  );
  await page.getByLabel("Sort by").selectOption("rank");
  await expect(page.locator("main li h3").first()).toHaveText("Paper Cup");
  await page.getByRole("button", { name: "2025", exact: true }).click();
  await page.getByRole("button", { name: "Lantern platform", exact: true }).click();
  await page.getByRole("button", { name: "Lantern Night", exact: true }).click();
  await page.getByRole("button", { name: "2", exact: true }).click();
  await page.getByLabel("Search certificates").fill("CUP");
  await expect(page.getByRole("heading", { name: "Lantern Cup" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Paper Cup" })).toHaveCount(0);
  await page.getByLabel("Search certificates").fill("missing record");
  await expect(page.getByText("No certificates match those filters.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByRole("heading", { name: "Paper Cup" })).toBeVisible();
});

test("lightbox focus, arrows, swipe, close, captions and direct linking", async ({ page }) => {
  await page.goto("/credentials");
  const open = page.getByRole("link", { name: "View certificate Lantern Cup" });
  await open.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Close certificate" })).toBeFocused();
  const image = dialog.getByRole("img");
  await expect(image).toHaveAttribute("alt", "Sample Lantern certificate");
  await expect
    .poll(() => image.evaluate((img) => (img as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => !!document.activeElement?.closest("dialog"))).toBe(true);
  }
  await dialog.getByRole("button", { name: "Close certificate" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(dialog).toHaveAccessibleName("Paper Cup · Fixture organizer");
  await dialog.evaluate((el) => {
    const fire = (type: string, x: number) =>
      el.dispatchEvent(
        new TouchEvent(type, {
          bubbles: true,
          touches:
            type === "touchstart"
              ? [new Touch({ identifier: 0, target: el, clientX: x, clientY: 10 })]
              : [],
          changedTouches: [new Touch({ identifier: 0, target: el, clientX: x, clientY: 10 })],
        }),
      );
    fire("touchstart", 10);
    fire("touchend", 90);
  });
  await expect(dialog).toHaveAccessibleName("Lantern Cup · Fixture organizer");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
  await page.goto("/credentials#certificate-" + ids[1]);
  await expect(dialog).toHaveAccessibleName("Paper Cup · Fixture organizer");
});

test("route handlers validate requests and publish only expected output", async ({
  request,
  page,
}) => {
  const cv = await request.get("/cv");
  expect(cv.ok()).toBe(true);
  expect(cv.headers()["content-disposition"]).toContain("K4os-CV.pdf");
  expect(await cv.body()).toEqual(cvBytes);
  expect((await request.get("/media/" + cvObject)).status()).toBe(404);
  try {
    okay(
      await db.storage
        .from("portfolio-cv")
        .update(cvObject, Buffer.concat([cvBytes, Buffer.from("changed")]), {
          contentType: "application/pdf",
        }),
    );
    expect((await request.get("/cv")).status()).toBe(503);
  } finally {
    okay(
      await db.storage
        .from("portfolio-cv")
        .update(cvObject, cvBytes, { contentType: "application/pdf" }),
    );
  }
  const sec = await request.get("/.well-known/security.txt");
  expect(sec.headers()["content-type"]).toBe("text/plain; charset=utf-8");
  const fields = Object.fromEntries(
    (await sec.text())
      .trim()
      .split("\n")
      .map((line) => line.split(/: (.*)/).slice(0, 2)),
  );
  expect(Object.keys(fields)).toEqual([
    "Contact",
    "Expires",
    "Preferred-Languages",
    "Canonical",
    "Policy",
  ]);
  expect(fields.Canonical).toBe("https://127.0.0.1:3100/.well-known/security.txt");
  expect(new URL(fields.Contact!).protocol).toBe("https:");
  const expiry = new Date(fields.Expires!);
  expect(expiry.toISOString().replace(".000", "")).toBe(fields.Expires);
  expect(Number(expiry)).toBeGreaterThan(Date.now());
  expect(Number(expiry) - Date.now()).toBeLessThan(366 * 86400000);
  const feed = await request.get("/feed.xml");
  expect(feed.headers()["content-type"]).toBe("application/rss+xml; charset=utf-8");
  expect(
    await page.evaluate(
      (text) => {
        const document = new DOMParser().parseFromString(text, "application/xml");
        return [
          document.documentElement.localName,
          document.querySelector("parsererror")?.textContent ?? null,
        ];
      },
      await feed.text(),
    ),
  ).toEqual(["rss", null]);
  expect(await (await request.get("/api/search?q=field&limit=1")).json()).toMatchObject({
    entries: [{ href: "/tools/field-index" }],
  });
  expect((await request.get("/api/search?limit=101")).status()).toBe(400);
  expect((await request.get("/api/search?q=" + "x".repeat(121))).status()).toBe(400);
  const media = await request.get("/media/" + paths[0]);
  expect(media.headers()["content-type"]).toBe("image/png");
  expect(await media.body()).toEqual(png);
  expect((await request.get("/media/missing.png")).status()).toBe(404);
  expect((await request.get("/media/%40bad.png")).status()).toBe(400);
  expect((await request.get("/media/" + Array(5).fill("x".repeat(110)).join("/"))).status()).toBe(
    414,
  );
  expect((await request.post("/api/revalidate")).status()).toBe(401);
  expect(
    (await request.post("/api/revalidate", { headers: auth, data: "x".repeat(1025) })).status(),
  ).toBe(413);
  expect(
    (await request.post("/api/revalidate", { headers: auth, data: "unexpected" })).status(),
  ).toBe(415);
  expect(
    (
      await request.post("/api/revalidate", { headers: { Authorization: "x".repeat(1025) } })
    ).status(),
  ).toBe(431);
  for (const path of [
    "/cv",
    "/.well-known/security.txt",
    "/feed.xml",
    "/api/search",
    "/media/" + paths[0],
  ]) {
    expect((await request.get(path + "?invalid=1")).status(), path).toBe(400);
    expect((await request.get(path + "?invalid=" + "x".repeat(2049))).status(), path).toBe(414);
  }
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /design");
  expect(robots).not.toContain("editor-area");
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Sitemap: https://127.0.0.1:3100/sitemap.xml");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/credentials");
  expect(sitemap).not.toMatch(/\/design|\/admin|editor-area|\/500/);
  expect((await request.get("/unknown-portfolio-route")).status()).toBe(404);
});

test("the dossier counts and profile date reflect edits after revalidation", async ({
  page,
  request,
}) => {
  const [profile] = okay(await db.from("profile").select("*"));
  const id = "fc340000-0000-0000-0000-000000000003";
  const post = {
    id,
    slug: "phase4-draft",
    title: "Phase Four Draft",
    excerpt: "Sealed record",
    content_md: "Private text",
    status: "draft" as const,
    reading_time: 1,
    is_public: true,
  };
  await page.goto("/");
  const toolChip = page.locator("#summary").getByText(/SAMPLE · \d+ tools/);
  const original = (await toolChip.textContent())!;
  try {
    okay(
      await db.from("tools").insert({
        id,
        slug: "phase4-tool",
        name: "SAMPLE Phase Four Tool",
        purpose: "Local verification",
        language: "Text",
        status: "Prototype",
        long_description_md: "Test fixture",
        is_sample: true,
        is_public: true,
      }),
    );
    okay(await db.from("posts").insert(post));
    okay(
      await db
        .from("profile")
        .update({ summary: "SAMPLE revalidation proof" })
        .eq("id", profile!.id),
    );
    await refresh(request);
    await page.reload();
    await expect(page.locator("#summary")).toContainText("SAMPLE revalidation proof");
    await expect(toolChip).toHaveText(
      original.replace(/\d+/, (number) => String(Number(number) + 1)),
    );
    const updated = okay(await db.from("profile").select("last_updated").single());
    await expect(page.locator("#summary time")).toHaveText(updated.last_updated);
    expect((await request.get("/blog/" + post.slug)).status()).toBe(404);
    expect(await (await request.get("/api/search")).text()).not.toContain(post.title);
    expect(await (await request.get("/feed.xml")).text()).not.toContain(post.title);
    okay(
      await db
        .from("posts")
        .update({
          status: "published",
          published_at: new Date().toISOString(),
          title: "Published & public",
        })
        .eq("id", id),
    );
    await refresh(request);
    expect((await request.get("/blog/" + post.slug)).status()).toBe(200);
    expect(await (await request.get("/feed.xml")).text()).toContain("Published &amp; public");
  } finally {
    okay(await db.from("tools").delete().eq("id", id));
    okay(await db.from("posts").delete().eq("id", id));
    okay(await db.from("profile").update({ summary: profile!.summary }).eq("id", profile!.id));
    await refresh(request);
  }
});

test("new secondary pages and the open lightbox pass axe", async ({ page }) => {
  for (const path of [
    "/credentials",
    "/tools",
    "/tools/contact-sheet",
    "/campaigns/paper-trail",
    "/security",
    "/500",
  ]) {
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
        path,
      ).toEqual([]);
    }
  }
  await page.goto("/credentials#certificate-" + ids[0]);
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
});

test("tool usage is copied through the clipboard action", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/tools/contact-sheet");
  await page.getByRole("button", { name: "Copy usage" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Copied." })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "contact-sheet original.png export.png",
  );
});
