import { describe, expect, it } from "vitest";
import { resolveSky, skyAtHour, skyTravel } from "@/lib/motion/sky";
import {
  frameBudget,
  NARROW_PARTICLE_LIMIT,
  PARTICLE_LIMIT,
  particleCounts,
} from "@/lib/motion/budget";

describe("visitor-local sky", () => {
  it.each([
    [0, "night"],
    [5, "night"],
    [6, "morning"],
    [14, "morning"],
    [15, "golden-hour"],
    [17, "golden-hour"],
    [18, "dusk"],
    [19, "dusk"],
    [20, "night"],
    [23, "night"],
  ] as const)("selects %s as %s", (hour, theme) => {
    expect(skyAtHour(hour)).toBe(theme);
  });

  it("honours only known development overrides and clamps the parallax travel", () => {
    expect(resolveSky(6, "dusk", true)).toBe("dusk");
    expect(resolveSky(6, "dusk", false)).toBe("morning");
    expect(resolveSky(6, "nope", true)).toBe("morning");
    expect([skyTravel(5, 100), skyTravel(-50, 100), skyTravel(-400, 100)]).toEqual([-0, -6, -12]);
  });
});

describe("particle work", () => {
  it("caps both variants and removes rain and fireflies from light mode", () => {
    for (const compact of [false, true])
      for (const dark of [false, true]) {
        const high = particleCounts(compact, dark, false);
        const low = particleCounts(compact, dark, true);
        const total = (sample: typeof high) => Object.values(sample).reduce((a, b) => a + b);
        expect(total(high)).toBeLessThanOrEqual(compact ? NARROW_PARTICLE_LIMIT : PARTICLE_LIMIT);
        expect(total(low)).toBeLessThan(total(high));
        if (!dark) expect(high.fireflies + high.rain).toBe(0);
      }
  });
  it("degrades only after a measured frame window with sustained misses", () => {
    const measure = frameBudget();
    for (let i = 0; i < 47; i++) expect(measure(16)).toBeNull();
    expect(measure(16)).toEqual({ meanMs: 16, slow: 0, frames: 48, degrade: false });
    for (let i = 0; i < 47; i++) measure(i < 14 ? 32 : 16);
    expect(measure(16)).toMatchObject({ slow: 14, frames: 48, degrade: true });
    expect(measure(16)).toBeNull();
  });
});
