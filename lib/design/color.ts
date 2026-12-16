/**
 * WCAG 2.x colour maths.
 *
 * Pure functions with no DOM or Node access, so the same code runs in unit
 * tests, build scripts and server rendering.
 */

export interface Rgb {
  r: number;
  g: number;
  b: number;
}

/** Minimum contrast ratios from WCAG 2.2 success criteria 1.4.3, 1.4.6 and 1.4.11. */
export const WCAG = {
  /** Body text and images of text below 18pt / 14pt bold. */
  text: 4.5,
  /** Text at 18pt or 14pt bold, and non-text UI parts that convey information. */
  largeTextOrUi: 3,
  /** Enhanced (AAA) body text. */
  textEnhanced: 7,
} as const;

const HEX_3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i;
const HEX_6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i;

/** The three colour channels captured by a successful hex or rgb() match. */
function channels(match: RegExpExecArray): readonly [string, string, string] {
  const r = match[1];
  const g = match[2];
  const b = match[3];
  if (r === undefined || g === undefined || b === undefined) {
    throw new Error(`Colour pattern matched "${match[0]}" but did not capture three channels`);
  }
  return [r, g, b];
}

/** Parse `#rgb` or `#rrggbb`. Returns null for anything else. */
export function parseHex(input: string): Rgb | null {
  const value = input.trim();
  const short = HEX_3.exec(value);
  if (short) {
    const [r, g, b] = channels(short);
    return {
      r: Number.parseInt(r + r, 16),
      g: Number.parseInt(g + g, 16),
      b: Number.parseInt(b + b, 16),
    };
  }
  const long = HEX_6.exec(value);
  if (long) {
    const [r, g, b] = channels(long);
    return {
      r: Number.parseInt(r, 16),
      g: Number.parseInt(g, 16),
      b: Number.parseInt(b, 16),
    };
  }
  return null;
}

/** Parse `#rgb`, `#rrggbb`, `rgb(r g b)`, `rgb(r g b / a)` or `rgba(r, g, b, a)`. */
export function parseColor(input: string): Rgb | { rgb: Rgb; alpha: number } | null {
  const value = input.trim();
  const hex = parseHex(value);
  if (hex) return hex;
  const match =
    /^rgba?\(\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*[, ]\s*([\d.]+)\s*(?:[,/]\s*([\d.]+)\s*%?)?\s*\)$/i.exec(
      value,
    );
  if (!match) return null;
  const [r, g, b] = channels(match);
  const a = match[4];
  const rgb = {
    r: Number.parseFloat(r),
    g: Number.parseFloat(g),
    b: Number.parseFloat(b),
  };
  if (a === undefined) return rgb;
  const parsed = Number.parseFloat(a);
  return { rgb, alpha: parsed > 1 ? parsed / 100 : parsed };
}

function channelToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** WCAG relative luminance (0 = black, 1 = white). Channels are 0–255. */
export function relativeLuminance({ r, g, b }: Rgb): number {
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

/** WCAG contrast ratio in the range 1 … 21. Order of arguments does not matter. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Linear interpolation in sRGB space. `weight` is the share of `b` (0–1). */
export function mix(a: Rgb, b: Rgb, weight: number): Rgb {
  const w = Math.min(1, Math.max(0, weight));
  const lerp = (x: number, y: number) => Math.round(x + (y - x) * w);
  return { r: lerp(a.r, b.r), g: lerp(a.g, b.g), b: lerp(a.b, b.b) };
}

/** What you actually see when a colour of `alpha` opacity sits on `background`. */
export function composite(color: Rgb, alpha: number, background: Rgb): Rgb {
  return mix(background, color, alpha);
}

/** `#rrggbb`, lowercase. */
export function formatHex({ r, g, b }: Rgb): string {
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}

/** Round to `digits` decimals, avoiding `-0`. */
export function round(value: number, digits = 2): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor + 0;
}
