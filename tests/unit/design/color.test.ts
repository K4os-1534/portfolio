import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import {
  composite,
  contrastRatio,
  formatHex,
  mix,
  parseColor,
  parseHex,
  relativeLuminance,
  round,
} from "@/lib/design/color";

const TOKENS_CSS = path.join(process.cwd(), "styles", "tokens.css");

describe("parseHex", () => {
  it("expands three-digit hex", () => {
    expect(parseHex("#abc")).toEqual({ r: 170, g: 187, b: 204 });
  });

  it("parses six-digit hex case-insensitively", () => {
    expect(parseHex("#E6D9C3")).toEqual({ r: 230, g: 217, b: 195 });
  });

  it("returns null for anything that is not hex", () => {
    for (const bad of ["", "red", "rgb(1 2 3)", "#12345", "#1234567", "fff"]) {
      expect(parseHex(bad)).toBeNull();
    }
  });
});

describe("parseColor", () => {
  it("reads the modern slash syntax used by the tokens", () => {
    expect(parseColor("rgb(47 42 36 / 0.5)")).toEqual({ rgb: { r: 47, g: 42, b: 36 }, alpha: 0.5 });
  });

  it("reads the legacy comma syntax", () => {
    expect(parseColor("rgba(47, 42, 36, 0.5)")).toEqual({
      rgb: { r: 47, g: 42, b: 36 },
      alpha: 0.5,
    });
  });

  it("returns a plain colour when there is no alpha", () => {
    expect(parseColor("rgb(1 2 3)")).toEqual({ r: 1, g: 2, b: 3 });
    expect(parseColor("#fff")).toEqual({ r: 255, g: 255, b: 255 });
  });
});

describe("relativeLuminance", () => {
  it("is 0 for black and 1 for white", () => {
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1, 10);
  });

  it("matches the WCAG 2.2 worked reference values", () => {
    // Red and blue primaries are the standard sanity checks.
    expect(relativeLuminance({ r: 255, g: 0, b: 0 })).toBeCloseTo(0.2126, 4);
    expect(relativeLuminance({ r: 0, g: 0, b: 255 })).toBeCloseTo(0.0722, 4);
  });
});

describe("contrastRatio", () => {
  it("is 21:1 for black on white", () => {
    const black = { r: 0, g: 0, b: 0 };
    const white = { r: 255, g: 255, b: 255 };
    expect(contrastRatio(black, white)).toBeCloseTo(21, 10);
  });

  it("is symmetric", () => {
    const a = { r: 230, g: 217, b: 195 };
    const b = { r: 47, g: 42, b: 36 };
    expect(contrastRatio(a, b)).toBe(contrastRatio(b, a));
  });

  it("is exactly 1 for a colour against itself", () => {
    const c = { r: 122, g: 139, b: 106 };
    expect(contrastRatio(c, c)).toBe(1);
  });

  it("never drops below 1", () => {
    const a = { r: 254, g: 254, b: 254 };
    const b = { r: 255, g: 255, b: 255 };
    expect(contrastRatio(a, b)).toBeGreaterThanOrEqual(1);
  });
});

describe("mix and composite", () => {
  it("returns the first colour at weight 0 and the second at weight 1", () => {
    const a = { r: 0, g: 0, b: 0 };
    const b = { r: 200, g: 100, b: 50 };
    expect(mix(a, b, 0)).toEqual(a);
    expect(mix(a, b, 1)).toEqual(b);
  });

  it("blends at the midpoint", () => {
    expect(mix({ r: 0, g: 0, b: 0 }, { r: 200, g: 200, b: 200 }, 0.5)).toEqual({
      r: 100,
      g: 100,
      b: 100,
    });
  });

  it("clamps weights outside 0–1", () => {
    const b = { r: 10, g: 20, b: 30 };
    expect(mix({ r: 0, g: 0, b: 0 }, b, 5)).toEqual(b);
    expect(mix({ r: 0, g: 0, b: 0 }, b, -5)).toEqual({ r: 0, g: 0, b: 0 });
  });

  it("composite is fully opaque at alpha 1 and invisible at alpha 0", () => {
    const base = { r: 36, g: 35, b: 31 };
    const layer = { r: 255, g: 226, b: 180 };
    expect(composite(layer, 1, base)).toEqual(layer);
    expect(composite(layer, 0, base)).toEqual(base);
  });
});

describe("formatHex and round", () => {
  it("formats with lowercase, zero-padded pairs", () => {
    expect(formatHex({ r: 15, g: 160, b: 205 })).toBe("#0fa0cd");
  });

  it("round never returns negative zero", () => {
    expect(Object.is(round(-0.001), 0)).toBe(true);
    expect(round(3.14159)).toBe(3.14);
  });

  it("every colour written in tokens.css round-trips through the parser", () => {
    const css = readFileSync(TOKENS_CSS, "utf8");
    const hexes = [...new Set(css.match(/#[0-9a-f]{6}\b/gi) ?? [])];
    expect(hexes.length).toBeGreaterThan(20);
    for (const hex of hexes) {
      const parsed = parseHex(hex);
      expect(parsed, hex).not.toBeNull();
      expect(formatHex(parsed!), hex).toBe(hex.toLowerCase());
    }
  });
});
