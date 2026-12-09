import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { parseTokensCss } from "@/lib/design/tokens";

const css = readFileSync(path.join(process.cwd(), "styles", "tokens.css"), "utf8");
const sizeOf = parseTokensCss(css).light;

/** Evaluate a length expression such as `0.9688rem + 0.1389vw` at a viewport width. */
function pixels(expression: string, viewport: number, rem = 16): number {
  let total = 0;
  for (const term of expression.split("+")) {
    const t = term.trim();
    const value = Number.parseFloat(t);
    if (t.endsWith("rem")) total += value * rem;
    else if (t.endsWith("vw")) total += (value / 100) * viewport;
    else if (t.endsWith("px")) total += value;
    else throw new Error(`Unsupported length "${t}" in "${expression}"`);
  }
  return total;
}

/** Resolve a token that may be a fixed length or `clamp(min, preferred, max)`. */
function resolveSize(token: string, viewport: number): number {
  const value = sizeOf.get(token);
  if (value === undefined) throw new Error(`Missing token --${token}`);
  const clamp = /^clamp\((.+)\)$/.exec(value.trim());
  if (!clamp) return pixels(value, viewport);
  const [min, preferred, max] = clamp[1]!.split(",").map((part) => part.trim());
  return Math.min(
    Math.max(pixels(preferred!, viewport), pixels(min!, viewport)),
    pixels(max!, viewport),
  );
}

const FLUID_STEPS = [
  "text-base",
  "text-lg",
  "text-xl",
  "text-2xl",
  "text-3xl",
  "text-4xl",
  "text-display",
];
const ALL_STEPS = ["text-xs", "text-sm", ...FLUID_STEPS];
const VIEWPORTS = [320, 360, 390, 768, 1024, 1280, 1440, 1920];

describe("type scale", () => {
  it("every fluid step is a continuous clamp between 360px and 1440px", () => {
    for (const token of FLUID_STEPS) {
      const value = sizeOf.get(token)!;
      const clamp = /^clamp\((.+)\)$/.exec(value.trim());
      expect(clamp, `${token} is not fluid`).not.toBeNull();
      const [min, preferred, max] = clamp![1]!.split(",").map((part) => part.trim());
      // The preferred size must meet the minimum exactly at 360px and the
      // maximum exactly at 1440px; otherwise part of the range is wasted or
      // the annotated sizes are wrong.
      expect(pixels(preferred!, 360), `${token} at 360px`).toBeCloseTo(pixels(min!, 0), 1);
      expect(pixels(preferred!, 1440), `${token} at 1440px`).toBeCloseTo(pixels(max!, 0), 1);
    }
  });

  it("grows by at most 0.5px per viewport pixel (no jump between steps)", () => {
    for (const viewport of VIEWPORTS.slice(1)) {
      for (const token of ALL_STEPS) {
        const a = resolveSize(token, viewport - 1);
        const b = resolveSize(token, viewport);
        expect(b - a, `${token} at ${viewport}px`).toBeLessThanOrEqual(0.5);
        expect(b - a, `${token} at ${viewport}px`).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it("the steps are strictly increasing at every tested width", () => {
    for (const viewport of VIEWPORTS) {
      const sizes = ALL_STEPS.map((token) => resolveSize(token, viewport));
      for (let i = 1; i < sizes.length; i += 1) {
        expect(sizes[i], `${ALL_STEPS[i]} > ${ALL_STEPS[i - 1]} at ${viewport}px`).toBeGreaterThan(
          sizes[i - 1]!,
        );
      }
    }
  });

  it("keeps body text inside the 16–18px range the brief specifies", () => {
    for (const viewport of VIEWPORTS) {
      const base = resolveSize("text-base", viewport);
      expect(base).toBeGreaterThanOrEqual(16);
      expect(base).toBeLessThanOrEqual(18);
    }
  });

  it("uses a body line height of 1.65", () => {
    expect(sizeOf.get("leading-body")).toBe("1.65");
  });

  it("the smallest step is 12px (labels only) and nothing is smaller", () => {
    expect(resolveSize("text-xs", 1440)).toBe(12);
    for (const viewport of VIEWPORTS) {
      for (const token of ALL_STEPS) {
        expect(resolveSize(token, viewport)).toBeGreaterThanOrEqual(12);
      }
    }
  });
});

describe("spacing, radius and layout tokens", () => {
  it("has exactly the three radii the brief names, plus a pill", () => {
    expect(sizeOf.get("radius-sm")).toBe("12px");
    expect(sizeOf.get("radius-md")).toBe("16px");
    expect(sizeOf.get("radius-lg")).toBe("24px");
    expect(sizeOf.get("radius-full")).toBe("9999px");
  });

  it("section padding spans 64px at the narrow end to 160px at the wide end", () => {
    const value = sizeOf.get("section-padding")!;
    const clamp = /^clamp\((.+)\)$/.exec(value)!;
    const [min, , max] = clamp[1]!.split(",").map((part) => part.trim());
    expect(pixels(min!, 0)).toBe(64);
    expect(pixels(max!, 0)).toBe(160);
    expect(pixels(clamp[1]!.split(",")[1]!.trim(), 1440)).toBeCloseTo(160, 0);
  });

  it("layout widths match the brief", () => {
    expect(sizeOf.get("container-max")).toBe("1120px");
    expect(sizeOf.get("prose-width")).toBe("680px");
    expect(sizeOf.get("tap-target")).toBe("44px");
  });

  it("stacking order increases with each layer", () => {
    const order = ["z-raised", "z-sticky", "z-header", "z-overlay", "z-modal", "z-toast"];
    const values = order.map((name) => Number(sizeOf.get(name)));
    for (let i = 1; i < values.length; i += 1) {
      expect(values[i]).toBeGreaterThan(values[i - 1]!);
    }
  });
});
