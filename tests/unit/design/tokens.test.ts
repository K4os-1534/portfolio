import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { referencedTokens } from "@/lib/design/contrast";
import { CONTRAST_PAIRS } from "@/lib/design/contrast-pairs";
import { parseHex, relativeLuminance } from "@/lib/design/color";
import { parseTokensCss, resolve, type DesignTokens } from "@/lib/design/tokens";

const TOKENS_CSS = path.join(process.cwd(), "styles", "tokens.css");
const css = readFileSync(TOKENS_CSS, "utf8");
const tokens: DesignTokens = parseTokensCss(css);

/** Token names the brief fixes. They must not be renamed away. */
export const CORE_TOKENS = [
  "--bg",
  "--surface",
  "--surface-raised",
  "--border",
  "--text",
  "--text-muted",
  "--ember",
  "--ember-ink",
  "--ember-wash",
  "--blush",
  "--honey",
  "--sage",
  "--sage-ink",
  "--clay",
] as const;

describe("tokens.css", () => {
  it("defines every token the pair list depends on", () => {
    const missing = referencedTokens(CONTRAST_PAIRS).filter((name) => !tokens.light.has(name));
    expect(missing).toEqual([]);
  });

  it("keeps the core palette tokens under their spec names in both themes", () => {
    for (const token of CORE_TOKENS) {
      const name = token.slice(2);
      expect(tokens.light.get(name), `light ${token}`).toMatch(/^#[0-9a-f]{6}$/i);
      expect(tokens.dark.get(name), `dark ${token}`).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });

  it("uses the exact core values the brief specifies for the light theme", () => {
    const expected: Record<string, string> = {
      "--bg": "#e6d9c3",
      "--surface": "#efe5d2",
      "--border": "#cbbba1",
      "--text": "#2f2a24",
      "--text-muted": "#5e5548",
      "--ember": "#a8483f",
      "--ember-ink": "#8f3b34",
      "--ember-wash": "#e3c5b5",
      "--blush": "#e8c3c0",
      "--honey": "#e6c48a",
      "--sage": "#7a8b6a",
      "--sage-ink": "#4f6043",
      "--clay": "#b8836a",
    };
    for (const [token, value] of Object.entries(expected)) {
      expect(tokens.light.get(token.slice(2))?.toLowerCase(), token).toBe(value);
    }
  });

  it("uses the exact core values the brief specifies for the dark theme", () => {
    const expected: Record<string, string> = {
      "--bg": "#24231f",
      "--surface": "#2e2c27",
      "--text": "#eae0cf",
      "--ember": "#c9695e",
      "--ember-ink": "#e29a90",
      "--ember-wash": "#4a2e2a",
      "--blush": "#d9a9a8",
      "--sage": "#9caf8a",
      "--clay": "#d0a088",
    };
    for (const [token, value] of Object.entries(expected)) {
      expect(tokens.dark.get(token.slice(2))?.toLowerCase(), token).toBe(value);
    }
  });

  it("declares surface-raised lighter than surface in both themes", () => {
    for (const theme of ["light", "dark"] as const) {
      const luminance = (name: string) => {
        const rgb = parseHex(resolve(tokens, name, theme));
        if (!rgb) throw new Error(`--${name} is not a hex colour`);
        return relativeLuminance(rgb);
      };
      expect(luminance("surface-raised"), theme).toBeGreaterThan(luminance("surface"));
    }
  });

  it("the no-JavaScript fallback block is byte-for-byte the dark theme", () => {
    // Without JS the theme attribute is never written, so the copy of the dark
    // values inside `@media (prefers-color-scheme: dark)` is what a visitor
    // gets. If it drifts, dark mode looks different with and without JS.
    const names = new Set([...tokens.dark.keys(), ...tokens.systemDark.keys()]);
    const drift = [...names].filter(
      (name) => tokens.dark.get(name) !== tokens.systemDark.get(name),
    );
    expect(drift).toEqual([]);
    expect(tokens.systemDark.size).toBe(tokens.dark.size);
  });

  it("the dark theme overrides every colour the light theme defines", () => {
    const colours = [...tokens.light.keys()].filter(
      (name) =>
        !name.startsWith("font-") &&
        !name.startsWith("text-") &&
        !name.startsWith("leading") &&
        !name.startsWith("avatar-") &&
        !name.startsWith("print-"),
    );
    const notOverridden = colours.filter(
      (name) =>
        !tokens.dark.has(name) &&
        /^#|^rgb/.test(tokens.light.get(name) ?? "") &&
        name !== "shadow-sm" &&
        name !== "shadow-md" &&
        name !== "shadow-lg",
    );
    expect(notOverridden).toEqual([]);
  });

  it("preserves the sampled avatar colors in both themes", () => {
    const avatarColors = [...tokens.light.keys()].filter(
      (name) => name.startsWith("avatar-") && name !== "avatar-stage",
    );
    expect(avatarColors).toHaveLength(7);
    for (const name of avatarColors) {
      expect(tokens.dark.has(name)).toBe(false);
      expect(resolve(tokens, name, "dark")).toBe(resolve(tokens, name, "light"));
    }
  });

  it("shadows are tinted with the warm brown token, never grey or black", () => {
    for (const shadow of ["shadow-sm", "shadow-md", "shadow-lg"]) {
      const value = tokens.light.get(shadow);
      expect(value, shadow).toMatch(/^0 /);
      // Every colour stop in the shadow uses --shadow-rgb.
      const stops = value?.match(/rgb\([^)]*\)/g) ?? [];
      expect(stops.length).toBeGreaterThan(0);
      for (const stop of stops) expect(stop).toContain("var(--shadow-rgb)");
    }
    expect(tokens.light.get("shadow-rgb")).toBe("62 48 34");
  });
});

describe("resolve", () => {
  it("returns the light value for light", () => {
    expect(resolve(tokens, "bg", "light")).toBe("#e6d9c3");
  });

  it("prefers the dark value and falls back to light", () => {
    expect(resolve(tokens, "bg", "dark")).toBe("#24231f");
    // A theme-independent token exists only in the light map.
    expect(resolve(tokens, "radius-md", "dark")).toBe("16px");
  });

  it("throws for an unknown token instead of returning undefined", () => {
    expect(() => resolve(tokens, "not-a-token", "light")).toThrow(/not-a-token/);
  });
});

describe("parseTokensCss", () => {
  it("finds nested fallback blocks and ignores comments", () => {
    const parsed = parseTokensCss(`
      /* :root { --fake: 1; } */
      :root { --a: #111111; --b: rgb(1 2 3 / 0.5); }
      @media (prefers-color-scheme: dark) {
        :root:not([data-theme]) { --a: #222222; }
      }
      .unrelated { --c: 3; }
    `);
    expect(parsed.light.get("a")).toBe("#111111");
    expect(parsed.light.get("b")).toBe("rgb(1 2 3 / 0.5)");
    expect(parsed.light.has("--c")).toBe(false);
    expect(parsed.light.has("c")).toBe(false);
    expect(parsed.systemDark.get("a")).toBe("#222222");
  });

  it("keeps semicolons inside parentheses and quotes intact", () => {
    const parsed = parseTokensCss(
      ':root { --grain: url("data:image/svg+xml;utf8,<svg/>"); --after: 1; }',
    );
    expect(parsed.light.get("grain")).toBe('url("data:image/svg+xml;utf8,<svg/>")');
    expect(parsed.light.get("after")).toBe("1");
  });

  it("merges repeated :root blocks in source order", () => {
    const parsed = parseTokensCss(":root { --x: 1; } :root { --y: 2; --x: 3; }");
    expect(parsed.light.get("x")).toBe("3");
    expect(parsed.light.get("y")).toBe("2");
  });
});
