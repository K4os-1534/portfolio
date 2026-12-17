import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { createClient } from "@supabase/supabase-js";
import { expect, test, type APIRequestContext } from "@playwright/test";
import type { Database } from "@/supabase/types/database";

const db = createClient<Database>(
  process.env.PORTFOLIO_TEST_DB_URL!,
  process.env.PHASE4_DB_SERVICE!,
  {
    auth: { persistSession: false, autoRefreshToken: false },
  },
);
const auth = { Authorization: "Bearer " + process.env.PHASE4_TEST_SECRET };
const prefix = "phase4-verify";
const ids = ["fc340000-0000-0000-0000-000000000001", "fc340000-0000-0000-0000-000000000002"];
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aigAAAABJRU5ErkJggg==",
  "base64",
);
const paths = [prefix + "/first.png", prefix + "/second.png"];
const cvObject = prefix + "/approved.pdf";
const cvBytes = readFileSync("app/cv/sample-cv.pdf");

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
  await page
    .getByRole("button", { name: "Verify Certified Penetration Testing Specialist" })
    .click();
  await expect(page.getByRole("dialog", { name: "Verification link pending" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Open HTB verifier" })).toHaveAttribute(
    "href",
    "https://www.hackthebox.com/certificates",
  );

  await page.keyboard.press("Escape");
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

test("route handlers validate requests and publish only expected output", async ({ request }) => {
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
  expect(Object.keys(fields)).toEqual(["Contact", "Expires", "Preferred-Languages", "Canonical"]);
  expect(fields.Canonical).toBe("https://127.0.0.1:3100/.well-known/security.txt");
  expect(new URL(fields.Contact!).protocol).toBe("https:");
  const expiry = new Date(fields.Expires!);
  expect(expiry.toISOString().replace(".000", "")).toBe(fields.Expires);
  expect(Number(expiry)).toBeGreaterThan(Date.now());
  expect(Number(expiry) - Date.now()).toBeLessThan(366 * 86400000);
  expect((await request.get("/feed.xml")).status()).toBe(410);
  expect(await (await request.get("/api/search?q=field&limit=1")).json()).toMatchObject({
    entries: [{ href: "/work/tools/field-index" }],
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
  for (const path of ["/cv", "/.well-known/security.txt", "/api/search", "/media/" + paths[0]]) {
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
  expect(sitemap).toContain("/blog");
  expect(sitemap).not.toContain("/writeups");
  expect(sitemap).not.toMatch(/\/design|\/admin|editor-area|\/500/);
  expect((await request.get("/unknown-portfolio-route")).status()).toBe(404);
});

test("new secondary pages and the open lightbox pass axe", async ({ page }) => {
  for (const path of [
    "/credentials",
    "/work",
    "/work/tools/contact-sheet",
    "/work/projects/paper-trail",
    "/about",
    "/blog",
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
  await page.goto("/work/tools/contact-sheet");
  await page.getByRole("button", { name: "Copy usage" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Copied." })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    "contact-sheet original.png export.png",
  );
});

test("published writeups are clamped, labeled and limited to approved article links", async ({
  page,
  request,
}) => {
  const url = "https://k4os-1534.github.io/posts/role-fixture/";
  const rows = okay(
    await db
      .from("blog_cards")
      .insert([
        {
          title: "Visible fixture",
          description: "An article about documenting observations. ".repeat(3),
          url,
          published: true,
          is_sample: true,
        },
        {
          title: "Hidden fixture",
          description: "Draft",
          url: url + "draft/",
          published: false,
          is_sample: true,
        },
        {
          title: "Unapproved fixture",
          description: "Disallowed host",
          url: "https://example.com/fixture",
          published: true,
          is_sample: true,
        },
      ])
      .select("id"),
  );
  try {
    await refresh(request);
    await page.goto("/blog");
    const card = page
      .getByRole("listitem")
      .filter({ has: page.getByRole("heading", { name: "Visible fixture" }) });
    await expect(card.getByText("Sample", { exact: true })).toBeVisible();
    await expect(card.locator(".line-clamp-2")).toHaveCSS("-webkit-line-clamp", "2");
    const link = card.getByRole("link", { name: /Read on blog: Visible fixture/ });
    await expect(link).toHaveAttribute("href", url);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    await expect(
      page.getByRole("heading", { name: /Hidden fixture|Unapproved fixture/ }),
    ).toHaveCount(0);
    okay(await db.from("blog_cards").update({ published: false }).eq("url", url));
    await refresh(request);
    await page.reload();
    await expect(card).toHaveCount(0);
  } finally {
    okay(
      await db
        .from("blog_cards")
        .delete()
        .in(
          "id",
          rows.map((row) => row.id),
        ),
    );
    await refresh(request);
  }
});

test("Home omits stats for live records and Contact reveals only public fragments", async ({
  page,
  request,
}) => {
  const eventId = "fc340000-0000-0000-0000-000000000011";
  const emailId = "fc340000-0000-0000-0000-000000000012";
  const hiddenId = "fc340000-0000-0000-0000-000000000013";
  const toolId = "fc340000-0000-0000-0000-000000000014";
  const credentialId = "fc340000-0000-0000-0000-000000000015";
  const verificationUrl = "https://example.com/verify-r4";
  const address = "r4-test@example.invalid";
  const fragments = ["r4-test", "example.invalid"];
  try {
    okay(
      await db.from("ctf_events").insert({
        id: eventId,
        name: "R4 integration fixture",
        year: 2026,
        is_public: true,
        is_sample: false,
      }),
    );
    okay(
      await db.from("links").insert([
        {
          id: emailId,
          kind: "email",
          label: "R4 email",
          email_fragments: fragments,
          is_public: true,
          is_sample: false,
        },
        {
          id: hiddenId,
          kind: "email",
          label: "R4 private email",
          email_fragments: ["private-test", "example.invalid"],
          is_public: false,
          is_sample: false,
        },
      ]),
    );
    okay(
      await db.from("tools").insert({
        id: toolId,
        slug: "r4-image-fixture",
        name: "R4 image fixture",
        purpose: "Verify an approved demo image.",
        status: "Preview",
        long_description_md: "Isolated integration fixture.",
        demo_media_path: paths[0],
        is_public: true,
        is_sample: false,
      }),
    );
    okay(
      await db.from("certifications").insert({
        id: credentialId,
        name: "Certified Penetration Testing Specialist",
        issuer: "Hack The Box",
        kind: "professional",
        verify_url: verificationUrl,
        is_public: true,
        is_sample: false,
      }),
    );
    await refresh(request);
    const response = await page.goto("/");
    const initial = await response!.text();
    expect(initial).not.toContain(address);
    expect(initial).not.toContain("r4-test");
    const stats = page.getByRole("list", { name: "Portfolio at a glance" });
    await expect(stats).toHaveCount(0);
    await page.getByRole("button", { name: "Contact", exact: true }).click();
    const dialog = page.getByRole("dialog", { name: "Contact K4os" });
    const reveal = dialog.getByRole("button", { name: "Show email address" });
    await expect(reveal).toBeVisible();
    await expect(dialog.getByText(address)).toHaveCount(0);
    await reveal.click();
    await expect(dialog.getByRole("link", { name: address })).toHaveAttribute(
      "href",
      "mailto:" + address,
    );

    const contact = await request.get("/api/contact");
    expect(contact.headers()["cache-control"]).toBe("no-store");
    expect(contact.headers()["x-robots-tag"]).toBe("noindex");
    expect((await contact.json()).fragments).toEqual(fragments);
    expect(await contact.text()).not.toContain("private-test");
    expect((await request.get("/api/contact?unexpected=1")).status()).toBe(400);

    await page.goto("/credentials");
    await expect(
      page.getByRole("heading", { name: "Certified Penetration Testing Specialist" }),
    ).toHaveCount(1);
    await expect(
      page.getByRole("link", { name: "Verify Certified Penetration Testing Specialist" }),
    ).toHaveAttribute("href", verificationUrl);
    await page.goto("/work/tools/r4-image-fixture");
    const demo = page.getByRole("img", { name: "R4 image fixture demo" });
    await expect(demo).toBeVisible();
    await expect.poll(() => demo.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBe(1);
    okay(await db.from("ctf_events").update({ is_public: false }).eq("id", eventId));
    await refresh(request);
    await page.goto("/");
    await expect(stats).toHaveCount(0);
  } finally {
    okay(await db.from("links").delete().in("id", [emailId, hiddenId]));
    okay(await db.from("certifications").delete().eq("id", credentialId));
    okay(await db.from("tools").delete().eq("id", toolId));
    okay(await db.from("ctf_events").delete().eq("id", eventId));
    await refresh(request);
  }
});

test("a published level-five skill fills all five dots without a tactic", async ({
  page,
  request,
}) => {
  const name = "Five-point verification";
  const row = okay(
    await db
      .from("skills")
      .insert({
        name,
        confidence: 5,
        evidence_note: "Local test evidence",
        is_sample: true,
        is_public: true,
      })
      .select("id")
      .single(),
  );
  try {
    await refresh(request);
    await page.goto("/work");
    await expect(page.getByText(name)).toBeVisible();
    const level = page.locator('[data-confidence="5"]').first();
    await expect(level.locator("span")).toHaveCount(5);
    await expect(level.locator("span.bg-sage-ink")).toHaveCount(5);
    await expect(level.locator("..")).toContainText("Proficient");
  } finally {
    okay(await db.from("skills").delete().eq("id", row.id));
    await refresh(request);
  }
});
