import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "./fixtures";

test("Blog opens on All and supports keyboard tag filtering", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/blog");
  const group = page.getByRole("group", { name: "Filter posts by tag" });
  const all = group.getByRole("button").first();
  await expect(all).toHaveText("All");
  await expect(all).toHaveAttribute("aria-pressed", "true");
  const tag = group.getByRole("button", { name: /Hack The Box/i });
  await tag.press("Enter");
  await expect(tag).toHaveAttribute("aria-pressed", "true");
  await expect(all).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("heading", { name: "Cap", exact: true })).toBeVisible();
  await all.click();
  await expect(all).toHaveAttribute("aria-pressed", "true");
  await expect(tag).toHaveAttribute("aria-pressed", "false");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});

test("Home keeps the recruiter actions without stat badges", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.locator("[data-room-stats]")).toHaveCount(0);
  await expect(page.getByRole("list", { name: "Portfolio at a glance" })).toHaveCount(0);
  await expect(page.locator("main").getByRole("link", { name: "Download CV" })).toHaveAttribute(
    "href",
    "/cv",
  );
  expect((await request.get("/cv")).headers()["content-type"]).toContain("application/pdf");
  await page.getByRole("link", { name: "See my work" }).click();
  await page.getByRole("link", { name: "Open project" }).first().click();
  await expect(page.getByRole("link", { name: "Back to Work" })).toBeVisible();
});

test("Contact fetches on open, reveals an address on request and returns keyboard focus", async ({
  page,
}) => {
  const address = "r4%review@example.invalid";
  let calls = 0;
  await page.route("**/api/contact", async (route) => {
    calls += 1;
    await route.fulfill({ json: { fragments: ["r4%review", "example.invalid"], handles: [] } });
  });
  const initial = await page.goto("/about");
  expect(await initial!.text()).not.toContain(address);
  expect(calls).toBe(0);
  const contact = page.getByRole("button", { name: "Contact", exact: true }).first();
  await contact.click();
  const panel = page.getByRole("dialog", { name: "Contact K4os" });
  const reveal = panel.getByRole("button", { name: "Show email address" });
  await expect(reveal).toBeVisible();
  await expect(panel.getByText(address)).toHaveCount(0);
  await reveal.click();
  const email = panel.getByRole("link", { name: address });
  await expect(email).toBeFocused();
  await expect(email).toHaveAttribute("href", "mailto:r4%25review@example.invalid");
  expect(
    (
      await new AxeBuilder({ page })
        .include("dialog[open]")
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(contact).toBeFocused();
  expect(calls).toBe(1);
});

test("slow navigation shows feedback and no-script visitors get complete pages", async ({
  page,
  browser,
}) => {
  await page.goto("/");
  let release: () => void = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(
    (url) => url.pathname === "/credentials" && url.searchParams.has("_rsc"),
    async (route) => {
      await gate;
      await route.continue();
    },
  );
  try {
    await page.locator("main").getByRole("link", { name: "Credentials" }).click();
    const spinner = page.getByRole("status").filter({ hasText: "Loading credentials" });
    await expect(spinner).toBeVisible();
    const pos = await spinner.boundingBox();
    expect(Math.abs(pos!.x + pos!.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(2);
    expect(Math.abs(pos!.y + pos!.height / 2 - page.viewportSize()!.height / 2)).toBeLessThan(2);
    await expect(page.locator("#public-navigation-feedback")).toHaveCSS(
      "backdrop-filter",
      "blur(5px)",
    );
  } finally {
    release();
  }
  await expect(page.getByRole("heading", { name: "Credentials", exact: true })).toBeVisible();
  const noScript = await browser.newContext({ javaScriptEnabled: false, ignoreHTTPSErrors: true });
  try {
    const plain = await noScript.newPage();
    await plain.goto(new URL("/credentials", page.url()).href);
    await expect(
      plain.getByRole("heading", { name: "Certified Penetration Testing Specialist" }),
    ).toBeVisible();
    await expect(plain.getByText("Loading credentials")).toBeHidden();
  } finally {
    await noScript.close();
  }
});

test("credential empty and print states retain the portfolio content", async ({ page }) => {
  await page.goto("/credentials");
  await page.getByLabel("Search certificates").fill("not a matching certificate");
  await expect(page.getByText("No certificates match those filters.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.getByText("No certificates match those filters.")).toBeHidden();
  await page.emulateMedia({ media: "print", colorScheme: "dark" });
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(
    page.getByRole("heading", { name: "Certified Penetration Testing Specialist" }),
  ).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
  await expect(page.getByLabel("Search certificates")).toBeHidden();
  await expect(page.locator("#footer")).toBeHidden();
});
