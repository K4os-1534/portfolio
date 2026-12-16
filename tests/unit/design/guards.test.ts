import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";

import {
  GENERATED_TOKENS_PATH,
  readGeneratedTokensModule,
  renderTokensModuleFromCss,
} from "@/lib/design/generate";

const root = process.cwd();
const read = (relative: string) => readFileSync(path.join(root, relative), "utf8");

function walk(relative: string, skip: (file: string) => boolean = () => false): string[] {
  const absolute = path.join(root, relative);
  if (!statSync(absolute).isDirectory()) {
    const single = path.relative(root, absolute);
    return skip(single) ? [] : [single];
  }
  return readdirSync(absolute, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(root, path.join(entry.parentPath, entry.name)))
    .filter((file) => !skip(file))
    .sort();
}

describe("generated design tokens", () => {
  it("lib/design/tokens.generated.ts matches styles/tokens.css", async () => {
    const expected = await renderTokensModuleFromCss(read("styles/tokens.css"));
    const actual = await readGeneratedTokensModule(root);
    expect(actual, "Run `pnpm design:sync` after editing styles/tokens.css").toBe(expected);
  });

  it("the generated module is valid TypeScript that exports both themes", () => {
    const source = read(GENERATED_TOKENS_PATH);
    expect(source).toMatch(/export const TOKENS/);
    expect(source).toMatch(/\n  light: \{/);
    expect(source).toMatch(/\n  dark: \{/);
  });

  it("generation is deterministic", async () => {
    const css = read("styles/tokens.css");
    expect(await renderTokensModuleFromCss(css)).toBe(await renderTokensModuleFromCss(css));
  });
});

/* ------------------------------------------------------------------ */
/* Colour literals                                                     */
/* ------------------------------------------------------------------ */

/** The one file where a colour value may be written. */
const TOKENS_FILE = "styles/tokens.css";

const SCAN_ROOTS = ["app", "components", "lib", "styles", "scripts", "public/brand", "proxy.ts"];
const SCANNED_EXTENSIONS = new Set([".ts", ".tsx", ".css", ".mjs", ".svg"]);

function scannedFiles(): string[] {
  const files = SCAN_ROOTS.flatMap((dir) =>
    walk(dir, (file) => {
      const ext = path.extname(file);
      if (!SCANNED_EXTENSIONS.has(ext)) return true;
      // Vendored fonts and their licence texts are not source code.
      if (file.startsWith(path.join("styles", "fonts"))) return true;
      // The generated token module is a copy of tokens.css by definition.
      if (
        file === GENERATED_TOKENS_PATH ||
        file === path.join("public", "brand", "k4os-avatar.svg")
      ) {
        return true;
      }
      return file === TOKENS_FILE;
    }),
  );
  return files.sort();
}

const HEX_COLOUR = /(^|[^&\w])#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})(?![\w-])/i;
const COLOUR_FUNCTION = /\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;

/** The CSS named colours. `transparent`, `currentColor` and `none` are not colours and are not listed. */
const NAMED_COLOURS = new Set(
  (
    "aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood " +
    "cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson darkblue darkcyan darkgoldenrod " +
    "darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon " +
    "darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet deeppink deepskyblue dimgray " +
    "dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green " +
    "greenyellow grey honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon " +
    "lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightgrey lightpink lightsalmon " +
    "lightseagreen lightskyblue lightslategray lightslategrey lightsteelblue lightyellow lime limegreen linen magenta " +
    "maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen " +
    "mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive " +
    "olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachperu peru " +
    "pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen " +
    "seashell sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato " +
    "turquoise violet wheat white whitesmoke yellow yellowgreen"
  ).split(" "),
);

function isNamedColour(value: string): boolean {
  return NAMED_COLOURS.has(value.toLowerCase());
}

interface Hit {
  readonly line: number;
  readonly snippet: string;
}

/** Property and attribute names that take a colour, in both CSS and JSX spelling. */
const COLOUR_PROPERTY =
  /\b(?:color|background(?:-color)?|backgroundColor|(?:border|outline|text-decoration|column-rule)(?:-[\w-]+)?-color|borderColor|outlineColor|fill|stroke|stop-?[cC]olor|flood-?[cC]olor|lighting-?[cC]olor)\s*[:=]\s*["']?([a-z]+)\b/gi;

/** A CSS shorthand or property set to something other than a token or a keyword. */
const CSS_COLOUR_DECLARATION =
  /\b(?:color|background(?:-color)?|(?:border|outline|text-decoration|column-rule)(?:-[\w-]+)?-color|fill|stroke)\s*:\s*(?!var\(|inherit|initial|unset|revert|transparent|none|color-mix\()[a-z]/i;

/** Remove comments while keeping every line in place, so line numbers survive. */
function stripComments(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(^|[^:])\/\/.*$/gm, "$1");
}

/**
 * Report lines that write a colour as a literal. At most one finding per
 * line: a line either contains a colour literal or it does not.
 *
 * `extension` decides whether CSS declarations are examined at all. A
 * TypeScript object property called `background` is not a CSS declaration.
 */
function findColourLiterals(source: string, extension = ".css"): Hit[] {
  const hits: Hit[] = [];
  const rawLines = source.split("\n");
  const lines = stripComments(source).split("\n");
  for (const [index, line] of lines.entries()) {
    // A fragment link such as href="#summary" is an id, not a colour.
    const code = line
      .replace(/\bhref=(["'])#[\w-]+\1/g, 'href=""')
      .replace(/url\(#\w+\)/g, "url()");
    const named = [...code.matchAll(COLOUR_PROPERTY)].some((m) => isNamedColour(m[1]!));
    const cssDeclaration = extension === ".css" && CSS_COLOUR_DECLARATION.test(code);
    if (HEX_COLOUR.test(code) || COLOUR_FUNCTION.test(code) || named || cssDeclaration) {
      hits.push({ line: index + 1, snippet: rawLines[index]!.trim() });
    }
  }
  return hits;
}

describe("colour lives in one file", () => {
  it("finds source files to scan", () => {
    const files = scannedFiles();
    expect(files.length).toBeGreaterThan(10);
    expect(files).toContain(path.join("styles", "globals.css"));
    expect(files).toContain(path.join("components", "ui", "button.tsx"));
  });

  it("never scans the token file itself or vendored assets", () => {
    const files = scannedFiles();
    expect(files).not.toContain(TOKENS_FILE);
    expect(files).not.toContain(GENERATED_TOKENS_PATH);
    expect(files.filter((f) => f.endsWith(".woff2") || f.endsWith(".txt"))).toEqual([]);
  });

  it("contains no colour literal outside styles/tokens.css", () => {
    const offenders = scannedFiles().flatMap((file) =>
      findColourLiterals(read(file), path.extname(file)).map(
        (hit) => `${file}:${hit.line}  ${hit.snippet}`,
      ),
    );
    expect(offenders, "Use a token (var(--…) or a Tailwind utility)").toEqual([]);
  });

  it("retires the pale sage interaction tint", () => {
    const files = [...scannedFiles(), TOKENS_FILE, GENERATED_TOKENS_PATH];
    expect(files.filter((file) => /#d(?:8ddc5|9dfc6)|sage-subtle/i.test(read(file)))).toEqual([]);
  });

  it("the detector itself catches each kind of literal", () => {
    const samples: [string, string][] = [
      ['const c = "#fff";', ".ts"],
      ["background: #E6D9C3;", ".css"],
      ["color: rgb(36 35 31);", ".css"],
      ["border-color: rgba(0,0,0,.2);", ".css"],
      ["fill: red;", ".css"],
      ['<path fill="royalblue" />', ".tsx"],
      ["style={{ color: 'rebeccapurple' }}", ".tsx"],
      ['stopColor="navy"', ".tsx"],
      ["backgroundColor: 'tomato',", ".tsx"],
    ];
    for (const [sample, extension] of samples) {
      expect(findColourLiterals(sample, extension), sample).toHaveLength(1);
    }
    const allowed: [string, string][] = [
      ['href="#summary"', ".tsx"],
      ["url(#gradient)", ".css"],
      ["background-color: var(--surface);", ".css"],
      ["color: inherit;", ".css"],
      ["fill: none;", ".css"],
      ['stroke="currentColor"', ".tsx"],
      ["color: color-mix(in srgb, var(--sage) 20%, transparent);", ".css"],
      ["// #TODO is not a colour", ".ts"],
      ["/** Parse `#rgb`, `rgb(r g b)`. */", ".ts"],
      ["/* background: #ffffff; */", ".css"],
      ['const id = "#abc-def";', ".ts"],
      ["-webkit-tap-highlight-color: transparent;", ".css"],
      ["background-color: transparent;", ".css"],
      // TypeScript object properties are not CSS declarations.
      ["background: bg,", ".ts"],
      ['background: "surface",', ".ts"],
      ["foreground: ink,", ".ts"],
      ['color: token("--bg"),', ".ts"],
    ];
    for (const [sample, extension] of allowed) {
      expect(findColourLiterals(sample, extension), sample).toEqual([]);
    }
  });

  it("keeps line numbers accurate when comments are removed", () => {
    const source = ["const a = 1;", "/** rgb(1 2 3) */", "// #fff", 'const b = "#abcdef";'].join(
      "\n",
    );
    expect(findColourLiterals(source, ".ts")).toEqual([
      { line: 4, snippet: 'const b = "#abcdef";' },
    ]);
  });
});

/* ------------------------------------------------------------------ */
/* Vendored fonts                                                      */
/* ------------------------------------------------------------------ */

describe("vendored fonts", () => {
  const FONTS_DIRECTORY = path.join("styles", "fonts");

  it("every font file is a WOFF2 and matches its recorded checksum", () => {
    const readme = read(path.join(FONTS_DIRECTORY, "README.md"));
    const recorded = new Map(
      [...readme.matchAll(/^([0-9a-f]{64})\s{2}([\w.-]+\.woff2)$/gm)].map((m) => [m[2]!, m[1]!]),
    );
    expect(recorded.size).toBe(4);

    const files = walk(FONTS_DIRECTORY, (file) => !file.endsWith(".woff2"));
    expect(files).toHaveLength(4);
    for (const file of files) {
      const name = path.basename(file);
      const bytes = readFileSync(path.join(root, file));
      expect(bytes.subarray(0, 4).toString("latin1"), name).toBe("wOF2");
      const digest = createHash("sha256").update(bytes).digest("hex");
      expect(digest, name).toBe(recorded.get(name));
    }
  });

  it("ships the licence for every family", () => {
    const licences = walk(path.join(FONTS_DIRECTORY, "licenses"));
    expect(licences).toHaveLength(4);
    for (const licence of licences) {
      expect(read(licence)).toContain("SIL Open Font License");
    }
  });
});
