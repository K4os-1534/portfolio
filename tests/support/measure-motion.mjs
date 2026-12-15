import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

const url = process.argv[2] ?? "https://127.0.0.1:3100";
const output = process.argv[3] ?? "test-results/redesign-r5";
const browser = await chromium.launch();
const results = [];

try {
  for (const viewport of [
    { width: 390, height: 844 },
    { width: 1440, height: 900 },
  ]) {
    for (const colorScheme of ["light", "dark"]) {
      for (const reducedMotion of ["reduce", "no-preference"]) {
        const context = await browser.newContext({
          viewport,
          colorScheme,
          reducedMotion,
          ignoreHTTPSErrors: true,
          hasTouch: viewport.width === 390,
          isMobile: viewport.width === 390,
        });
        try {
          const page = await context.newPage();
          await page.goto(url);
          await page.waitForFunction(
            () =>
              [...document.querySelectorAll("picture[data-room-layer] img")].filter(
                (element) => element.getBoundingClientRect().width > 0 && element.naturalWidth > 0,
              ).length === 2,
          );
          if (reducedMotion === "no-preference") {
            await page.locator('[data-motion-running="true"]').waitFor({ state: "attached" });
          }
          await page.evaluate(() => document.fonts.ready);
          const metrics = await page.evaluate(async () => {
            const longTasks = [];
            const shifts = [];
            const paint = [];
            const observers = [
              new PerformanceObserver((list) => longTasks.push(...list.getEntries())),
              new PerformanceObserver((list) => shifts.push(...list.getEntries())),
              new PerformanceObserver((list) => paint.push(...list.getEntries())),
            ];
            observers[0].observe({ type: "longtask" });
            observers[1].observe({ type: "layout-shift" });
            observers[2].observe({ type: "largest-contentful-paint", buffered: true });
            const home = document.querySelector("[data-room-hero]");
            const geometry = () =>
              [home, home.querySelector("h1"), home.querySelector("a")].map((element) => {
                const { x, y, width, height } = element.getBoundingClientRect();
                return [x, y, width, height];
              });
            const before = geometry();
            const frames = await new Promise((resolve) => {
              const deltas = [];
              requestAnimationFrame((start) => {
                let previous = start;
                function sample(time) {
                  deltas.push(time - previous);
                  previous = time;
                  if (time - start < 1650) requestAnimationFrame(sample);
                  else resolve(deltas);
                }
                requestAnimationFrame(sample);
              });
            });
            for (const observer of observers) observer.disconnect();
            const sorted = [...frames].sort((a, b) => a - b);
            const visiblePetals = [...home.querySelectorAll("[data-petal]")].filter(
              (element) => element.getBoundingClientRect().width > 0,
            ).length;
            return {
              frames: frames.length,
              medianMs: sorted[Math.floor(sorted.length / 2)],
              p95Ms: sorted[Math.floor(sorted.length * 0.95)],
              longestMs: sorted.at(-1),
              slowFrames: frames.filter((frame) => frame > 25).length,
              longTasks: longTasks.length,
              layoutShift: shifts.reduce((total, shift) => total + shift.value, 0),
              sameGeometry: JSON.stringify(before) === JSON.stringify(geometry()),
              lcpMs: paint.at(-1)?.startTime ?? null,
              visiblePetals,
            };
          });
          results.push({ viewport: viewport.width, colorScheme, reducedMotion, ...metrics });
        } finally {
          await context.close();
        }
      }
    }
  }
} finally {
  await browser.close();
}

await mkdir(output, { recursive: true });
await writeFile(join(output, "frame-budget.json"), JSON.stringify(results, null, 2) + "\n");
console.table(results);
if (
  results.some(
    (run) =>
      run.slowFrames / run.frames >= 0.12 ||
      run.longTasks > 0 ||
      run.layoutShift > 0 ||
      !run.sameGeometry,
  )
) {
  process.exitCode = 1;
}
