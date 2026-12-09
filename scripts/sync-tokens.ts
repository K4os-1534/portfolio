/**
 * Regenerate `lib/design/tokens.generated.ts` from `styles/tokens.css`.
 *
 * `styles/tokens.css` stays the single source of truth. Server-side code that
 * cannot read a CSS variable — an Open Graph image, a browser theme colour, a
 * syntax theme — imports the generated constants instead of repeating values.
 *
 *   pnpm design:sync
 *
 * A test fails if the generated file no longer matches the stylesheet.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { GENERATED_TOKENS_PATH, renderTokensModuleFromCss } from "../lib/design/generate";
import { parseTokensCss } from "../lib/design/tokens";

async function main(): Promise<number> {
  const root = process.cwd();
  const css = await readFile(path.join(root, "styles", "tokens.css"), "utf8");
  const output = await renderTokensModuleFromCss(css);
  await writeFile(path.join(root, GENERATED_TOKENS_PATH), output);
  const tokens = parseTokensCss(css);
  console.log(
    `Wrote ${GENERATED_TOKENS_PATH} (${tokens.light.size} light, ${tokens.dark.size} dark tokens).`,
  );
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
