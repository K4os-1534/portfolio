import { expect, test } from "@playwright/test";
import { SKY_STATES } from "@/lib/motion/sky";

test("dev query can force all four clock states", async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on("console", (message) => {
    if (/hydrat.*match/i.test(message.text())) hydrationErrors.push(message.text());
  });
  page.on("pageerror", (error) => hydrationErrors.push(error.message));
  for (const state of SKY_STATES) {
    await page.goto("/?sky=" + state);
    const band = page.locator("[data-sky]");
    await expect(band).toHaveAttribute("data-sky", state);
    if (state === "night") {
      await expect(band.locator("[data-sky-stars]")).toBeVisible();
      await expect(band.locator("[data-sky-rays]")).toBeHidden();
    } else {
      await expect(band.locator("[data-sky-stars]")).toBeHidden();
      await expect(band.locator("[data-sky-rays]")).toBeVisible();
    }
  }
  expect(hydrationErrors).toEqual([]);
});

test("development logs frame time and reduces a deliberately slowed canvas", async ({ page }) => {
  const logs: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "debug" && message.text().startsWith("Sky:")) logs.push(message.text());
  });
  await page.addInitScript(() => {
    window.requestAnimationFrame = (callback) =>
      window.setTimeout(() => callback(performance.now()), 32);
    window.cancelAnimationFrame = (frame) => window.clearTimeout(frame);
  });
  await page.goto("/");
  const band = page.locator("[data-sky]");
  await band.scrollIntoViewIfNeeded();
  await expect(band).toHaveAttribute("data-motion-quality", "reduced", { timeout: 20_000 });
  expect(logs[0]).toMatch(/ms per frame, .* slow frames/);
});
