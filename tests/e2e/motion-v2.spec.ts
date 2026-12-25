import { expect, test } from "./fixtures";

test("one gust reaches the branch, steam and petals, and pauses with the room", async ({
  page,
}) => {
  await page.clock.install();
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const main = page.locator("[data-public-main]");
  await expect(main).toHaveAttribute("data-motion-running", "true");
  await expect(page.locator("[data-room-steam]")).toBeVisible();
  const steam = page.locator("[data-room-steam] path").first();
  const initial = await steam.getAttribute("d");
  await page.clock.runFor(9200);
  const waving = await steam.getAttribute("d");
  expect(waving).toMatch(/^M40 51Q/);
  expect(waving).not.toBe(initial);

  const wind = () => main.evaluate((element) => Number(element.style.getPropertyValue("--wind")));
  expect(await wind()).toBeGreaterThan(0.1);
  const transforms = await page
    .locator('[data-room-moving] [data-room-prop="sakura"]')
    .evaluate((branch) => ({
      branch: getComputedStyle(branch).rotate,

      petals: getComputedStyle(document.querySelector('[data-petal-field="room"] [data-petal]')!)
        .translate,
    }));
  expect(parseFloat(transforms.branch)).toBeLessThan(0);

  expect(parseFloat(transforms.petals)).toBeGreaterThan(0);

  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { configurable: true, value: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(main).toHaveAttribute("data-motion-running", "false");
  const held = await wind();
  const heldSteam = await steam.getAttribute("d");
  await page.clock.runFor(2500);
  expect(await wind()).toBe(held);
  expect(await steam.getAttribute("d")).toBe(heldSteam);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, "hidden");
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(main).toHaveAttribute("data-motion-running", "true");
  // A gust is symmetric and quantized to two decimals. Sample several
  // frames so two equal values either side of the peak cannot mask motion.
  const resumed = [];
  for (let i = 0; i < 4; i++) {
    await page.clock.runFor(120);
    resumed.push(await wind());
  }
  expect(new Set([held, ...resumed]).size).toBeGreaterThan(1);

  await page.evaluate(() => {
    document.body.style.paddingBottom = "150vh";
    window.scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
  });
  await expect(main).toHaveAttribute("data-motion-running", "false");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(main).toHaveAttribute("data-motion-running", "true");
});

test("the animation preference controls the scene and mobile reduces the petal count", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const room = page.locator("[data-room-hero]");
  const petals = room.locator("[data-petal]:visible");
  const avatar = room.locator("[data-avatar-pose]");
  await expect(petals).toHaveCount(0);
  await expect(avatar).toHaveCSS("animation-name", "none");
  await expect(room.locator("[data-room-pause]")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(petals).toHaveCount(3);
  await expect(avatar).toHaveCSS("animation-name", "avatar-breathe");
  await expect(room.locator("[data-room-light]")).toHaveCSS("animation-name", "room-light");
  // The eyes animate in short bursts rather than on a continuous timer.
  await page.evaluate(() => {
    document.querySelector("[data-room-hero]")!.addEventListener("animationstart", (event) => {
      if ((event as AnimationEvent).animationName === "avatar-blink")
        document.documentElement.dataset.blinked = "true";
    });
  });
  await page.getByRole("button", { name: "Desk lamp" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-blinked", "true", { timeout: 3000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(petals).toHaveCount(0);
  await expect(avatar).toHaveCSS("animation-name", "none");
  await expect(page.getByRole("link", { name: "See my work" })).toBeVisible();
  await page.reload();
  await expect(petals).toHaveCount(0);
});

test("each loose petal falls through the room and flutters", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("[data-public-main]")).toHaveAttribute("data-motion-running", "true");
  const petals = page.locator("[data-room-hero] [data-petal]:visible");
  await expect(petals).toHaveCount(6);
  const travel = await petals.evaluateAll((elements) =>
    elements.map((petal) => {
      const fall = petal.getAnimations()[0]!;
      const flutter = petal.querySelector("i")!.getAnimations()[0]!;
      const timing = fall.effect!.getTiming();
      const duration = Number(timing.duration);
      fall.pause();
      fall.currentTime = timing.delay! + duration * 0.25;
      const start = petal.getBoundingClientRect().top;
      fall.currentTime = timing.delay! + duration * 0.75;
      return {
        duration,
        distance: petal.getBoundingClientRect().top - start,
        flutter: flutter.playState,
      };
    }),
  );
  for (const petal of travel) {
    expect(petal.duration).toBeGreaterThanOrEqual(16_000);
    expect(petal.distance).toBeGreaterThan(200);
    expect(petal.flutter).toBe("running");
  }
});

test("the desk and backdrop stay fixed as the pointer moves and controls stay usable", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const room = page.locator("[data-room-hero]");
  await expect(room.locator("[data-petal]:visible")).toHaveCount(6);
  const positions = () =>
    room.locator("[data-room-scenery], [data-reflection]:visible").evaluateAll((layers) =>
      layers.map((layer) => {
        const { x, y } = layer.getBoundingClientRect();
        return [x, y];
      }),
    );
  const before = await positions();
  expect(before).toHaveLength(3);
  await room.hover({ position: { x: 120, y: 100 } });
  await page.mouse.move(1100, 520, { steps: 12 });
  expect(await positions()).toEqual(before);
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const underline = await nav
    .getByRole("link", { name: "Home" })
    .evaluate((el) => getComputedStyle(el, "::after").borderBottomWidth);
  expect(underline).toBe("2px");
  await expect(page.locator("[data-motion-sparkle]:visible")).toHaveCount(3);
  const contact = page.getByRole("banner").getByRole("button", { name: "Contact", exact: true });
  await contact.hover();
  await expect
    .poll(() => contact.evaluate((element) => getComputedStyle(element, "::after").animationName))
    .toBe("action-sparkle");
  const cv = page.getByRole("banner").getByRole("link", { name: "Download CV", exact: true });
  await cv.hover();
  await expect
    .poll(() => cv.evaluate((element) => getComputedStyle(element, "::after").animationName))
    .toBe("action-sparkle");

  await page.getByRole("link", { name: "See my work" }).click();
  await expect(page.getByRole("heading", { name: "Work", exact: true })).toBeVisible();
  const project = page.getByRole("link", { name: "Open project" }).first();
  await project.scrollIntoViewIfNeeded();
  await expect(project).toBeVisible();
  await project.hover();
  await expect(project.locator("xpath=ancestor::article")).toHaveCSS("translate", "0px -2px");
  await project.click();
  await expect(page.getByRole("link", { name: "Back to Work" })).toBeVisible();
  await expect(page.locator("[data-petal-field]:visible")).toHaveCount(0);
  await expect(page.locator('[data-petal-field="page"]')).toHaveCount(0);
});

test("sustained slow frames lower the particle count", async ({ page }) => {
  await page.addInitScript(() => {
    window.requestAnimationFrame = (callback) =>
      window.setTimeout(() => callback(performance.now()), 34);
    window.cancelAnimationFrame = (id) => window.clearTimeout(id);
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const main = page.locator("[data-public-main]");
  await expect(main).toHaveAttribute("data-motion-quality", "low", { timeout: 9000 });
  await expect(main.locator('[data-petal-field="room"] [data-petal]:visible')).toHaveCount(3);
  await expect(page.getByRole("link", { name: "See my work" })).toBeVisible();
});

test("scroll reveals start from readable content and cancel when the visitor switches motion off", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 650 });
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args: Parameters<Element["animate"]>) {
      const animation = animate.apply(this, args);
      if (this.hasAttribute("data-scroll-reveal")) animation.pause();
      return animation;
    };
  });
  await page.goto("/work");
  await expect(page.locator("[data-public-main]")).toHaveAttribute("data-motion-ready", "");
  const projectSection = page.getByRole("region", { name: "Projects" });
  await expect(projectSection).toHaveCSS("opacity", "1");
  await projectSection.scrollIntoViewIfNeeded();
  await expect.poll(() => projectSection.evaluate((el) => el.getAnimations().length)).toBe(1);
  await expect(projectSection).toHaveCSS("opacity", "0.99");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(projectSection).toHaveCSS("opacity", "1");
  await expect.poll(() => projectSection.evaluate((el) => el.getAnimations().length)).toBe(0);
});
