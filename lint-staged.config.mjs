/**
 * What runs before a commit, on the staged files only. lint-staged stashes
 * any unstaged changes first, so what is checked is exactly what would be
 * committed.
 */
const config = {
  // Function form: these commands take no file arguments.
  "**/*.{ts,tsx,mts}": [() => "pnpm typecheck"],
  "**/*.{ts,tsx,mts,mjs}": ["eslint --no-warn-ignored --max-warnings 0 --fix", "prettier --write"],
  "**/*.{css,json,md,yml,yaml}": ["prettier --write"],
};

export default config;
