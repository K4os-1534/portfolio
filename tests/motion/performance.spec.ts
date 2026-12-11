import { writeFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";

type PaintRecord = { time: number; titleCard: boolean };
type MotionEntry = PerformanceEntry & {
  hadRecentInput?: boolean;
  value?: number;
  element?: Element;
};
type Probe = {
  lcp: PaintRecord[];
  shifts: number[];
  tasks: number[];
  motionShifts: number[];
  measuring: boolean;
};

async function installProbe(page: Page) {
  await page.addInitScript(() => {
    const result: Probe = { lcp: [], shifts: [], tasks: [], motionShifts: [], measuring: false };
    Object.assign(window, { motionMeasurements: result });
    function observe(type: string, use: (entry: MotionEntry) => void) {
      new PerformanceObserver((list) => list.getEntries().forEach(use)).observe({
        type,
        buffered: true,
      });
    }
    observe("largest-contentful-paint", (entry) =>
      result.lcp.push({
        time: entry.startTime,
        titleCard: Boolean(entry.element?.closest("[data-title-card]")),
      }),
    );
    observe("layout-shift", (entry) => {
      if (entry.hadRecentInput) return;
      result.shifts.push(entry.value ?? 0);
      if (result.measuring) result.motionShifts.push(entry.value ?? 0);
    });
    observe("longtask", (entry) => {
      if (result.measuring) result.tasks.push(entry.duration);
    });
  });
}

async function sampleFrames(page: Page) {
  return page.evaluate(async () => {
    const output = (window as unknown as { motionMeasurements: Probe }).motionMeasurements;
    const frames: number[] = [];
    const watched = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    const layout = () =>
      watched
        .map((item) => [item.offsetTop, item.offsetWidth, item.offsetHeight].join(":"))
        .join("|");
    const before = layout();
    const first = await new Promise<number>(requestAnimationFrame);
    let previous = first;
    output.measuring = true;
    await new Promise<void>((resolve) => {
      function frame(now: number) {
        frames.push(now - previous);
        previous = now;
        if (now - first >= 1650) resolve();
        else requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    });
    await new Promise(requestAnimationFrame);
    output.measuring = false;
    return {
      frames: frames.length,
      median: frames.slice().sort((a, b) => a - b)[Math.floor(frames.length / 2)]!,
      slow: frames.filter((delta) => delta > 25).length,
      maxFrame: Math.max(...frames),
      layoutShift: output.shifts.reduce((sum, item) => sum + item, 0),
      motionShift: output.motionShifts.reduce((sum, item) => sum + item, 0),
      layoutStable: before === layout(),
      longTasks: output.tasks,
      lcp: output.lcp.at(-1) ?? null,
      titleWasCandidate: output.lcp.some((entry) => entry.titleCard),
    };
  });
}

// Playwright's trace filmstrip captures the moving viewport while it is
// sampled. The probe writes frame-budget.json instead so capture work does
// not compete with the scene for the frame budget.
test.use({ trace: "off" });

test("recorded frame budget and title-card paint check", async ({ browser, browserName }, info) => {
  test.skip(
    browserName !== "chromium",
    "Chromium supports the complete paint, layout shift and long-task probe.",
  );
  const recordings = [];
  for (const width of [390, 1440])
    for (const motion of ["off", "on"] as const) {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: "dark",
        reducedMotion: motion === "off" ? "reduce" : "no-preference",
        ignoreHTTPSErrors: true,
      });
      try {
        const page = await context.newPage();
        await installProbe(page);
        await page.goto("/");
        await page.evaluate(async () => {
          await document.fonts.ready;
        });
        const band = page.locator("[data-sky]");
        if (motion === "on") {
          await expect(band).toHaveAttribute("data-canvas-running", "");
          await expect
            .poll(() => page.evaluate(() => sessionStorage.getItem("k4os-title-card")))
            .toBe("shown");
        }
        await expect(page.locator("[data-title-card]")).not.toHaveAttribute("data-title-active");
        const result = await sampleFrames(page);
        const quality = await band.getAttribute("data-motion-quality");
        const particles = Number(await band.getAttribute("data-particle-count"));
        recordings.push({
          width,
          motion,
          quality,
          particles: motion === "on" ? particles : 0,
          ...result,
        });
      } finally {
        await context.close();
      }
    }
  const file = info.outputPath("frame-budget.json");
  await writeFile(file, JSON.stringify(recordings, null, 2) + "\n");
  await info.attach("frame budget", { path: file, contentType: "application/json" });
  for (const scene of recordings) {
    expect(scene.frames).toBeGreaterThanOrEqual(85);
    expect(scene.median).toBeLessThanOrEqual(18);
    expect(scene.slow / scene.frames).toBeLessThanOrEqual(0.12);
    expect(scene.longTasks).toEqual([]);
    expect(scene.layoutShift).toBeLessThan(0.05);
    expect(scene.motionShift).toBe(0);
    expect(scene.layoutStable).toBe(true);
    expect(scene.titleWasCandidate).toBe(false);
    expect(scene.lcp?.time).toBeGreaterThan(0);
    if (scene.motion === "on") {
      const baseline = recordings.find(
        (item) => item.width === scene.width && item.motion === "off",
      );
      expect(scene.lcp!.time - baseline!.lcp!.time).toBeLessThan(250);
    }
  }
});
