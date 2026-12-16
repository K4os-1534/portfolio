import { composite, contrastRatio, formatHex, parseColor, round, type Rgb, WCAG } from "./color";
import type { ContrastPair, ContrastRequirement } from "./contrast-pairs";
import { resolve, type DesignTokens } from "./tokens";

export type ThemeName = "light" | "dark";

/** The minimum ratio a requirement demands. `documented` pairs have none. */
export function minimumFor(requirement: ContrastRequirement): number | null {
  switch (requirement) {
    case "text":
      return WCAG.text;
    case "ui":
      return WCAG.largeTextOrUi;
    case "documented":
      return null;
  }
}

export interface PairResult {
  readonly pair: ContrastPair;
  readonly theme: ThemeName;
  readonly ratio: number;
  /** Null for `documented` pairs, which cannot fail. */
  readonly minimum: number | null;
  readonly passes: boolean;
  readonly foregroundHex: string;
  readonly backgroundHex: string;
}

function opaque(value: string): Rgb {
  const parsed = parseColor(value);
  if (!parsed) {
    throw new Error(`Token value "${value}" is not a colour`);
  }
  return "alpha" in parsed ? parsed.rgb : parsed;
}

function backgroundFor(tokens: DesignTokens, pair: ContrastPair, theme: ThemeName): Rgb {
  const { background } = pair;
  if (typeof background === "string") {
    return opaque(resolve(tokens, background, theme));
  }
  const overlay = parseColor(resolve(tokens, background.overlay, theme));
  if (!overlay || !("alpha" in overlay)) {
    throw new Error(`Token "--${background.overlay}" must be a colour with alpha`);
  }
  return composite(overlay.rgb, overlay.alpha, opaque(resolve(tokens, background.base, theme)));
}

/** Measure every pair in both themes. */
export function evaluatePairs(tokens: DesignTokens, pairs: readonly ContrastPair[]): PairResult[] {
  const results: PairResult[] = [];
  for (const theme of ["light", "dark"] as const) {
    for (const pair of pairs) {
      const foreground = opaque(resolve(tokens, pair.foreground, theme));
      const background = backgroundFor(tokens, pair, theme);
      const ratio = round(contrastRatio(foreground, background), 2);
      const minimum = minimumFor(pair.requirement);
      results.push({
        pair,
        theme,
        ratio,
        minimum,
        passes: minimum === null ? true : ratio >= minimum,
        foregroundHex: formatHex(foreground),
        backgroundHex: formatHex(background),
      });
    }
  }
  return results;
}

export interface ContrastSummary {
  readonly failures: PairResult[];
  readonly measured: number;
  readonly lowest: Record<ThemeName, PairResult | undefined>;
}

export function summarize(results: readonly PairResult[]): ContrastSummary {
  const enforced = results.filter((r) => r.minimum !== null);
  const lowest = (theme: ThemeName) =>
    enforced
      .filter((r) => r.theme === theme)
      .reduce<PairResult | undefined>(
        (low, r) => (low === undefined || r.ratio < low.ratio ? r : low),
        undefined,
      );
  return {
    failures: results.filter((r) => !r.passes),
    measured: enforced.length,
    lowest: { light: lowest("light"), dark: lowest("dark") },
  };
}

/** All unique token names the pair list depends on. */
export function referencedTokens(pairs: readonly ContrastPair[]): string[] {
  const names = new Set<string>();
  for (const pair of pairs) {
    names.add(pair.foreground);
    if (typeof pair.background === "string") names.add(pair.background);
    else {
      names.add(pair.background.overlay);
      names.add(pair.background.base);
    }
  }
  return [...names].sort();
}
