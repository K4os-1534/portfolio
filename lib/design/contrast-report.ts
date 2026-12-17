import { resolveConfig, format } from "prettier";

import type { PairResult } from "./contrast";

export const CONTRAST_TABLE_START = "<!-- contrast-table:start -->";
export const CONTRAST_TABLE_END = "<!-- contrast-table:end -->";

/** The file the table is written into; used to pick up the project's Prettier config. */
export const DESIGN_DOC_PATH = "DESIGN.md";

function ratioCell(result: PairResult): string {
  if (result.minimum === null) return `${result.ratio.toFixed(2)} (decorative)`;
  return result.passes ? result.ratio.toFixed(2) : `**${result.ratio.toFixed(2)} (fails)**`;
}

function minimumLabel(result: PairResult): string {
  return result.minimum === null ? "N/A" : `${result.minimum.toFixed(1)}:1`;
}

/** The table as plain Markdown, before formatting. */
function renderContrastTableUnformatted(results: readonly PairResult[]): string {
  const byPair = new Map<string, { light?: PairResult; dark?: PairResult }>();
  for (const result of results) {
    const entry = byPair.get(result.pair.id) ?? {};
    byPair.set(result.pair.id, { ...entry, [result.theme]: result });
  }

  const lines: string[] = [
    "| Pair | Where it is used | Light | Dark | Minimum |",
    "| --- | --- | --- | --- | --- |",
  ];
  for (const { pair } of results) {
    if (lines.some((line) => line.startsWith(`| \`${pair.id}\``))) continue;
    const light = byPair.get(pair.id)?.light;
    const dark = byPair.get(pair.id)?.dark;
    if (!light || !dark) continue;
    const tokens = `\`${light.foregroundHex}\` on \`${light.backgroundHex}\``;
    lines.push(
      `| \`${pair.id}\`<br>${tokens} | ${pair.where} | ${ratioCell(light)} | ${ratioCell(dark)} | ${minimumLabel(light)} |`,
    );
  }
  return lines.join("\n");
}

/**
 * The whole contrast record as one Markdown table: every pair, both themes,
 * the ratio demanded and whether it clears it.
 *
 * The result is formatted with the project's Prettier configuration, so that
 * the table written into DESIGN.md, the table Prettier itself would produce,
 * and the table a test compares against are always the same string.
 */
export async function renderContrastTable(results: readonly PairResult[]): Promise<string> {
  const config = (await resolveConfig(DESIGN_DOC_PATH)) ?? {};
  const formatted = await format(renderContrastTableUnformatted(results), {
    ...config,
    parser: "markdown",
  });
  // Prettier ends a document with a newline; the table is a fragment.
  return formatted.trimEnd();
}
