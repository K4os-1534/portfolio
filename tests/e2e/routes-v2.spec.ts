import { expect, test } from "./fixtures";

test("retired routes return permanent redirects or Gone", async ({ request }) => {
  for (const [path, target] of [
    ["/writeups", "/blog"],
    ["/blog/tags/forensics/", "/blog"],
    ["/blog/old/opengraph-image.png", "/blog"],
    ["/security", "/"],
    ["/tools", "/work"],
    ["/tools/contact-sheet", "/work/tools/contact-sheet"],
    ["/campaigns/paper-trail", "/work/projects/paper-trail"],
  ]) {
    const response = await request.get(path!, { maxRedirects: 0 });
    expect(response.status(), path).toBe(301);
    expect(new URL(response.headers().location!).pathname, path).toBe(target);
  }
  expect((await request.get("/.well-known/security.txt")).status()).toBe(404);
  expect((await request.get("/feed.xml")).status()).toBe(410);
  expect((await request.head("/feed.xml")).status()).toBe(410);
  expect((await request.get("/posts/retired")).status()).toBe(404);
  expect((await request.get("/work/tools/missing")).status()).toBe(404);
  expect((await request.get("/work/projects/missing")).status()).toBe(404);
});

test("work routes and top navigation follow the redesign", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const header = page.getByRole("banner");
  await header.getByRole("link", { name: "Work" }).click();
  await expect(header.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Tools" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Projects" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Skills" })).toHaveCount(0);
  await expect(
    page
      .getByRole("listitem")
      .filter({ hasText: "Contact Sheet" })
      .getByText("Prototype", { exact: true }),
  ).toBeVisible();
  await page.goto("/work/tools/contact-sheet");
  await expect(page.getByText("Prototype", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contact Sheet");
  await page.setViewportSize({ width: 320, height: 740 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(header.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
  await page.goto("/work/projects/paper-trail");
  await expect(page.getByRole("link", { name: "Back to Work" })).toHaveAttribute("href", "/work");
  for (const [label, path] of [
    ["Credentials", "/credentials"],
    ["Blog", "/blog"],
    ["About", "/about"],
  ]) {
    await header.getByRole("link", { name: label }).click();
    await expect(page).toHaveURL(new RegExp(path + "$"));
  }
});

test("mobile menu and contact dialog keep keyboard focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menuButton = page.getByRole("button", { name: "Menu" });
  await menuButton.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect(menu.getByRole("button", { name: "Close" })).toBeFocused();
  const contactButton = menu.getByRole("button", { name: "Contact" });
  await contactButton.focus();
  await page.keyboard.press("Enter");
  const contact = page.getByRole("dialog", { name: "Contact K4os" });
  await expect(contact).toBeVisible();
  await page.keyboard.press("Shift+Tab");
  await expect(contact.getByRole("link", { name: "GitHub profile" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(contactButton).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menuButton).toBeFocused();
});

test("single-destination cards share a hit area and external web links open safely", async ({
  page,
}) => {
  await page.goto("/work");
  const tool = page.locator("li[data-hover-card]").first();
  const width = (await tool.boundingBox())!.width;
  await tool.click({ position: { x: 22, y: 22 } });
  await expect(page).toHaveURL(/\/work\/tools\//);
  await expect(page.locator("main article > a:first-child")).toHaveAccessibleName("Back to Work");
  await page.getByRole("link", { name: "Back to Work" }).click();
  await expect(page).toHaveURL(/\/work$/);
  for (const route of ["/blog", "/about", "/credentials"]) {
    await page.goto(route);
    await expect(page.locator("[data-petal-field]")).toHaveCount(0);
    if (route === "/blog") {
      const blog = page.locator("article[data-hover-card]").first();
      expect((await blog.boundingBox())!.width).toBeCloseTo(width, 0);
      expect(
        await blog.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return document.elementFromPoint(box.x + 30, box.y + 30)?.closest("a")?.target;
        }),
      ).toBe("_blank");
    }
    if (route === "/about") await expect(page.getByText("Open to collaborate")).toHaveCount(0);
    for (const link of await page.locator('a[href^="http"]').all()) {
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", /noopener/);
    }
    for (const button of await page.locator("button:enabled:visible").all())
      await expect(button).toHaveCSS("cursor", "pointer");
  }
});
