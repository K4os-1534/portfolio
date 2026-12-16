import { expect, test } from "./fixtures";

test("retired routes return permanent redirects or Gone", async ({ request }) => {
  for (const [path, target] of [
    ["/blog", "/writeups"],
    ["/blog/tags/forensics/", "/writeups"],
    ["/blog/old/opengraph-image.png", "/writeups"],
    ["/security", "/"],
    ["/tools", "/work"],
    ["/tools/contact-sheet", "/work/tools/contact-sheet"],
    ["/campaigns/paper-trail", "/work/projects/paper-trail"],
  ]) {
    const response = await request.get(path!, { maxRedirects: 0 });
    expect(response.status(), path).toBe(301);
    expect(new URL(response.headers().location!).pathname, path).toBe(target);
  }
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
  await expect(page.getByRole("heading", { name: "Skills" })).toBeVisible();
  await page.goto("/work/tools/contact-sheet");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Contact Sheet");
  await expect(header.getByRole("link", { name: "Work" })).toHaveAttribute("aria-current", "page");
  await page.goto("/work/projects/paper-trail");
  await expect(page.getByRole("link", { name: "Back to Work" })).toHaveAttribute("href", "/work");
  for (const [label, path] of [
    ["Credentials", "/credentials"],
    ["Writeups", "/writeups"],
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
