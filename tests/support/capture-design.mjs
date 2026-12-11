import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";
const galleryUrl = new URL(process.argv[2] ?? "http://127.0.0.1:3000/design");
const out = resolve(process.argv[3] ?? "test-results/design-capture");
const screenshotOptions = {
  animations: "disabled",
  style: "nextjs-portal { display: none !important }",
};
const fullPageOptions = {
  ...screenshotOptions,
  // Full-page capture needs the same texture below the current viewport.
  style:
    screenshotOptions.style +
    " body { position: relative } [data-paper-grain] { position: absolute }",
};
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
try {
  const matrix = [390, 768, 1440, 1920].flatMap((width) =>
    ["light", "dark"].flatMap((colorScheme) =>
      ["no-preference", "reduce"].map((reducedMotion) => ({ width, colorScheme, reducedMotion })),
    ),
  );
  for (const { width, colorScheme, reducedMotion } of matrix) {
    const page = await browser.newPage({
      viewport: { width, height: width <= 390 ? 860 : 1000 },
      colorScheme,
      reducedMotion,
    });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const response = await page.goto(galleryUrl.href, {
      waitUntil: "domcontentloaded",
      timeout: 90_000,
    });
    if (response?.status() !== 200) throw new Error(`/design returned ${response?.status()}`);
    await page.evaluate(() => document.fonts.ready);
    await page.getByAltText("Original hand-drawn K4os avatar").evaluate((img) => img.decode());
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    if (overflow || errors.length)
      throw new Error(JSON.stringify({ width, colorScheme, overflow, errors }));
    const prefix = `${width}-${colorScheme}-${reducedMotion}`;
    const path = (name) => join(out, `${prefix}-${name}.png`);
    await page.screenshot({ path: path("gallery"), fullPage: true, ...fullPageOptions });
    if (reducedMotion === "reduce") {
      for (const id of ["palette", "avatar", "icons", "components"]) {
        await page.locator("#" + id).screenshot({ path: path(id), ...screenshotOptions });
      }
      await page.getByRole("button", { name: "Open example dialog" }).click();
      await page.getByRole("dialog").screenshot({ path: path("dialog"), ...screenshotOptions });
      await page.keyboard.press("Escape");
      await page.getByRole("button", { name: "Evidence" }).focus();
      await page.getByRole("tooltip").screenshot({ path: path("tooltip"), ...screenshotOptions });
      await page.goto(new URL("/", galleryUrl).href, {
        waitUntil: "domcontentloaded",
        timeout: 90_000,
      });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: path("home"), ...screenshotOptions });
    }
    await page.close();
    console.log(prefix);
  }
} finally {
  await browser.close();
}
