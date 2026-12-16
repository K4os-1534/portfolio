/**
 * Reader for `styles/tokens.css`.
 *
 * The CSS file is the single source of truth for design tokens. This module
 * turns it into plain data so tests, the contrast report and the token
 * generator can work with it without hand-maintained copies.
 */

export type TokenName = string;
export type TokenValues = ReadonlyMap<TokenName, string>;

export interface DesignTokens {
  /** Values from every top-level `:root` block (theme-independent + light defaults). */
  readonly light: TokenValues;
  /** Values from `[data-theme="dark"]`. Anything missing falls back to `light`. */
  readonly dark: TokenValues;
  /** Values from the no-JavaScript `prefers-color-scheme` fallback block. */
  readonly systemDark: TokenValues;
}

/** Resolve a token to its effective value in a theme (`dark` falls back to `light`). */
export function resolve(tokens: DesignTokens, name: TokenName, theme: "light" | "dark"): string {
  if (theme === "dark") {
    const dark = tokens.dark.get(name);
    if (dark !== undefined) return dark;
  }
  const light = tokens.light.get(name);
  if (light === undefined) {
    throw new Error(`Unknown design token "--${name}"`);
  }
  return light;
}

const DARK_SELECTOR = '[data-theme="dark"]';
const SYSTEM_DARK_SELECTOR = ":root:not([data-theme])";

/** Strip `/* … *​/` comments, but keep data URLs intact (they contain no `/*`). */
function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Split a declaration list on `;`, ignoring semicolons inside parentheses or quotes. */
function splitDeclarations(body: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let start = 0;
  for (let i = 0; i < body.length; i += 1) {
    const char = body[i];
    if (quote !== null) {
      if (char === "\\") {
        i += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "(") {
      depth += 1;
    } else if (char === ")") {
      depth = Math.max(0, depth - 1);
    } else if (char === ";" && depth === 0) {
      parts.push(body.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(body.slice(start));
  return parts;
}

function parseCustomProperties(body: string, into: Map<TokenName, string>): void {
  for (const declaration of splitDeclarations(body)) {
    const match = /(^|\s)--([a-z0-9-]+)\s*:\s*([\s\S]+)$/.exec(declaration.trim());
    const name = match?.[2];
    const value = match?.[3];
    if (name === undefined || value === undefined) continue;
    into.set(name, value.replace(/\s+/g, " ").trim());
  }
}

/**
 * Walk the stylesheet and collect custom properties per selector. Nested
 * blocks (such as `@media`) are entered; their inner selectors are matched at
 * any depth so the fallback block inside `@media` is found too.
 */
function walk(css: string, visitors: Record<string, Map<TokenName, string>>): void {
  let index = 0;
  const readBlock = (end: number): string => {
    const body = css.slice(index, end);
    index = end + 1;
    return body;
  };
  while (index < css.length) {
    const open = css.indexOf("{", index);
    if (open === -1) break;
    const selector = css.slice(index, open).replace(/\s+/g, " ").trim();
    index = open + 1;
    let depth = 1;
    let quote: string | null = null;
    let end = index;
    for (; end < css.length && depth > 0; end += 1) {
      const char = css[end];
      if (quote !== null) {
        if (char === "\\") end += 1;
        else if (char === quote) quote = null;
        continue;
      }
      if (char === '"' || char === "'") quote = char;
      else if (char === "{") depth += 1;
      else if (char === "}") depth -= 1;
    }
    const body = readBlock(end - 1);

    if (selector.startsWith("@")) {
      walk(body, visitors);
    } else {
      const target = visitors[selector];
      if (target) parseCustomProperties(body, target);
    }
  }
}

export function parseTokensCss(css: string): DesignTokens {
  const light = new Map<TokenName, string>();
  const dark = new Map<TokenName, string>();
  const systemDark = new Map<TokenName, string>();
  walk(stripComments(css), {
    ":root": light,
    ':root, [data-theme="light"]': light,
    [DARK_SELECTOR]: dark,
    [SYSTEM_DARK_SELECTOR]: systemDark,
  });
  return { light, dark, systemDark };
}

export const TOKEN_SELECTORS = {
  light: ":root",
  dark: DARK_SELECTOR,
  systemDark: SYSTEM_DARK_SELECTOR,
} as const;
