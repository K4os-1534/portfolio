import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { evaluatePairs, summarize } from "@/lib/design/contrast";
import {
  CONTRAST_TABLE_END,
  CONTRAST_TABLE_START,
  renderContrastTable,
} from "@/lib/design/contrast-report";
import { CONTRAST_PAIRS } from "@/lib/design/contrast-pairs";
import { parseTokensCss } from "@/lib/design/tokens";

const root = process.cwd();
const css = readFileSync(path.join(root, "styles", "tokens.css"), "utf8");
const results = evaluatePairs(parseTokensCss(css), CONTRAST_PAIRS);
const enforced = results.filter((r) => r.minimum !== null);

/**
 * A pair that passes by a hair might fail the moment a token is nudged. The
 * floor keeps every enforced pair comfortably clear of its threshold.
 */
const SAFETY_MARGIN = 0.25;

describe("WCAG AA contrast", () => {
  it("every enforced text and UI pair passes in both themes", () => {
    const failures = summarize(results).failures.map(
      (f) => `[${f.theme}] ${f.pair.id}: ${f.ratio}:1, needs ${f.minimum}:1 (${f.pair.where})`,
    );
    expect(failures).toEqual([]);
  });

  it("every enforced pair clears its threshold by a safety margin", () => {
    const tight = enforced
      .filter((r) => r.ratio - (r.minimum ?? 0) < SAFETY_MARGIN)
      .map((r) => `[${r.theme}] ${r.pair.id}: ${r.ratio}:1, needs ${r.minimum}:1`);
    expect(tight).toEqual([]);
  });

  it("pair ids are unique", () => {
    const ids = CONTRAST_PAIRS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("measures a substantial, non-trivial set of pairs", () => {
    // Guards against the list being accidentally emptied or truncated: every
    // pair is measured in both themes, and both themes enforce the same number.
    expect(results).toHaveLength(CONTRAST_PAIRS.length * 2);
    const perTheme = enforced.filter((r) => r.theme === "light").length;
    expect(perTheme).toBeGreaterThanOrEqual(45);
    expect(enforced.filter((r) => r.theme === "dark")).toHaveLength(perTheme);
  });

  it("reports a failing pair instead of hiding it", () => {
    // Sanity check of the checker itself: pure white text on a sand background
    // must be flagged as a failure for body text.
    const broken = parseTokensCss(
      ":root { --bg: #e6d9c3; --text: #ffffff; --text-muted: #ffffff; --border-strong: #cbbba1; --cursor-light: rgb(255 244 214 / 0); }",
    );
    const onePair = [{ ...CONTRAST_PAIRS[0]!, foreground: "text", background: "bg" }];
    const outcome = summarize(evaluatePairs(broken, onePair));
    expect(outcome.failures).toHaveLength(2);
    expect(outcome.failures[0]?.ratio).toBeLessThan(4.5);
  });

  it("the contrast table in DESIGN.md is in sync with tokens.css", async () => {
    const design = readFileSync(path.join(root, "DESIGN.md"), "utf8");
    const start = design.indexOf(CONTRAST_TABLE_START);
    const end = design.indexOf(CONTRAST_TABLE_END);
    expect(start, "DESIGN.md is missing the start marker").toBeGreaterThan(-1);
    expect(end, "DESIGN.md is missing the end marker").toBeGreaterThan(start);
    const current = design.slice(start + CONTRAST_TABLE_START.length, end).trim();
    expect(current, "Run `pnpm design:contrast -- --write` to refresh it").toBe(
      await renderContrastTable(results),
    );
  });
});
