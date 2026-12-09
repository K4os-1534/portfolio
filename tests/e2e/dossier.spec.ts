import { expect, test } from "./fixtures";
import { REPORT_ORDER } from "@/lib/site/sections";
import { channels } from "@/lib/content/sample-data";
test("dossier order and recruiter destinations", async ({ page, request }) => {
  await page.setViewportSize({ width: 1280, height: 840 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(
    await page
      .locator("main section[id],footer#footer")
      .evaluateAll((els) => els.map((el) => el.id)),
  ).toEqual(REPORT_ORDER.map((s) => s.id));
  const hero = page.locator("#summary");
  for (const link of await hero.getByRole("link").all()) await expect(link).toBeInViewport();
  const download = page.waitForEvent("download");
  await hero.getByRole("link", { name: /Download Full Dossier/ }).click();
  expect((await download).suggestedFilename()).toContain("SAMPLE");
  const pdf = await request.get("/cv");
  expect(pdf.headers()["content-type"]).toBe("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await hero.getByText("Establish Contact").click();
  await expect(page.locator("aside [aria-current=location]")).toHaveAttribute("href", "#contact");
  await expect(page.locator("#contact").getByText("GitHub profile")).toHaveAttribute(
    "href",
    channels.github,
  );
  await hero.getByText("CPTS verification").click();
  await expect(page.locator("aside [aria-current=location]")).toHaveAttribute(
    "href",
    "#credentials",
  );
  await expect(page.locator("#credentials a").first()).toHaveAttribute(
    "href",
    channels.credential ?? channels.verifier,
  );
  await hero.getByText(/Featured project/).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Operation Paper Trail");
  await expect(page.getByText("SAMPLE · Case study")).toBeVisible();
});
test("every local link resolves", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page
    .locator("a[href]")
    .evaluateAll((links) => [...new Set(links.map((a) => a.getAttribute("href")!))]);
  for (const href of hrefs) {
    if (href.startsWith("#")) await expect(page.locator(href)).toHaveCount(1);
    else if (href.startsWith("/")) expect((await request.get(href)).status(), href).toBe(200);
  }
});

for (const width of [390, 1440]) {
  test(`every visible dossier control is keyboard reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const selector = "a[href], button:not([disabled]), [tabindex='0']";
    const controls = page.locator(selector).filter({ visible: true });
    const count = await controls.count();
    const seen = new Set<number>();
    for (let i = 0; i < count + 2; i++) {
      await page.keyboard.press("Tab");
      const index = await controls.evaluateAll((els) =>
        els.indexOf(document.activeElement as HTMLElement),
      );
      if (index >= 0) seen.add(index);
    }
    expect(seen.size).toBe(count);
    if (width < 1024) {
      const menu = page.getByRole("button", { name: "Menu", exact: true });
      await menu.focus();
      await page.keyboard.press("Enter");
      const controls = page.getByRole("dialog").locator(selector).filter({ visible: true });
      const seen = new Set<number>();
      for (let i = 0; i < (await controls.count()) + 2; i++) {
        const index = await controls.evaluateAll((els) =>
          els.indexOf(document.activeElement as HTMLElement),
        );
        if (index >= 0) seen.add(index);
        await page.keyboard.press("Tab");
      }
      expect(seen.size).toBe(await controls.count());
      await page.keyboard.press("Escape");
      await expect(menu).toBeFocused();
    }
  });
}

test("scroll-spy follows a slow scroll in a wide viewport", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 800 });
  await page.goto("/");
  const profile = page.locator("#profile");
  const active = page.locator("aside [aria-current=location]");
  const top = await profile.evaluate((el) => el.getBoundingClientRect().top + window.scrollY);
  for (const [offset, expected] of [
    [270, "#summary"],
    [225, "#profile"],
    [270, "#summary"],
  ] as const) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), top - offset);
    await expect(active).toHaveAttribute("href", expected);
  }
});

test("sample records and preview metrics identify themselves", async ({ page }) => {
  await page.goto("/");
  const records = page.locator("main section article").filter({
    hasNot: page.getByRole("heading", {
      name: "Certified Penetration Testing Specialist",
      exact: true,
    }),
  });
  for (const card of await records.all())
    await expect(card.getByText(/^SAMPLE · /).first()).toBeVisible();
  const chips = page.locator("#summary").getByText(/^SAMPLE · \d/);
  await expect(chips).toHaveCount(3);
});
