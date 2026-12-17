/**
 * Measure every text/background pair the design system allows, in both themes.
 *
 *   pnpm design:contrast           print the table; exit 1 if any pair fails
 *   pnpm design:contrast --write   also refresh the table inside DESIGN.md
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { evaluatePairs, summarize } from "../lib/design/contrast";
import {
  CONTRAST_TABLE_END,
  CONTRAST_TABLE_START,
  renderContrastTable,
} from "../lib/design/contrast-report";
import { CONTRAST_PAIRS } from "../lib/design/contrast-pairs";
import { parseTokensCss } from "../lib/design/tokens";

const root = process.cwd();
const tokensPath = path.join(root, "styles", "tokens.css");
const designPath = path.join(root, "DESIGN.md");

async function main(): Promise<number> {
  const css = await readFile(tokensPath, "utf8");
  const results = evaluatePairs(parseTokensCss(css), CONTRAST_PAIRS);
  const summary = summarize(results);
  const table = await renderContrastTable(results);

  if (process.argv.includes("--write")) {
    const design = await readFile(designPath, "utf8");
    const start = design.indexOf(CONTRAST_TABLE_START);
    const end = design.indexOf(CONTRAST_TABLE_END);
    if (start === -1 || end === -1 || end < start) {
      console.error(
        `DESIGN.md is missing the ${CONTRAST_TABLE_START} / ${CONTRAST_TABLE_END} markers.`,
      );
      return 2;
    }
    const next = `${design.slice(0, start + CONTRAST_TABLE_START.length)}\n\n${table}\n\n${design.slice(end)}`;
    await writeFile(designPath, next);
  }

  console.log(table);
  console.log(
    `\n${summary.measured} enforced comparisons across light and dark. Lowest light ratio: ` +
      `${summary.lowest.light?.ratio.toFixed(2)} (${summary.lowest.light?.pair.id}); ` +
      `lowest dark ratio: ${summary.lowest.dark?.ratio.toFixed(2)} (${summary.lowest.dark?.pair.id}).`,
  );

  if (summary.failures.length > 0) {
    console.error(`\n${summary.failures.length} pair(s) FAIL WCAG AA:`);
    for (const failure of summary.failures) {
      console.error(
        `  [${failure.theme}] ${failure.pair.id} at ${failure.ratio.toFixed(2)}:1, needs ` +
          `${failure.minimum?.toFixed(1)}:1 (${failure.pair.where})`,
      );
    }
    return 1;
  }
  console.log("All enforced pairs meet WCAG AA.");
  return 0;
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  },
);
