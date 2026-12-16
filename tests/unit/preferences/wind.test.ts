import { expect, it } from "vitest";
import { createWind } from "@/lib/motion/wind";

it("starts a gentle gust every eight to twenty active seconds", () => {
  for (const [random, interval] of [
    [0, 8000],
    [0.5, 14000],
    [1, 20000],
  ] as const) {
    const wind = createWind(() => random);
    expect(wind(interval - 1)).toBe(0);
    expect(wind(interval)).toBe(0);
    expect(wind(interval + 1700)).toBeCloseTo(0.65 + 0.35 * random);
    expect(wind(interval + 3400)).toBe(0);
    expect(wind(interval * 2 - 1)).toBe(0);
    expect(wind(interval * 2 + 1700)).toBeCloseTo(0.65 + 0.35 * random);
  }
});
