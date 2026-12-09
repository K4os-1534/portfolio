import localFont from "next/font/local";

/*
 * Each family is declared exactly once. `next/font/local` self-hosts the
 * files (see `styles/fonts/README.md`) and exposes each family as a CSS
 * variable on <html>; `styles/globals.css` maps those variables to utilities.
 */

/** Headings. The "full" file carries the optical-size and softness axes. */
export const fraunces = localFont({
  src: [
    {
      path: "./fonts/fraunces-latin-variable.woff2",
      weight: "100 900",
      style: "normal",
    },
  ],
  variable: "--font-fraunces",
  display: "swap",
  preload: false,
  // A metric-matched fallback keeps the first paint from shifting.
  adjustFontFallback: "Times New Roman",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Georgia", "serif"],
});

/** Body and interface text. */
export const dmSans = localFont({
  src: [
    {
      path: "./fonts/dm-sans-latin-variable.woff2",
      weight: "100 1000",
      style: "normal",
    },
  ],
  variable: "--font-dm-sans",
  display: "swap",
  preload: false,
  adjustFontFallback: "Arial",
  fallback: ["system-ui", "sans-serif"],
});

/** Labels, ids, tags and dates. Never used for prose. */
export const jetBrainsMono = localFont({
  src: [
    {
      path: "./fonts/jetbrains-mono-latin-variable.woff2",
      weight: "100 800",
      style: "normal",
    },
  ],
  variable: "--font-jetbrains-mono",
  display: "swap",
  // Small labels do not need to compete with body and heading fonts for
  // bandwidth on the first load.
  preload: false,
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
});

/** Rare handwritten annotations. Not preloaded: it costs nothing on pages
 * that use none, because the browser only fetches a face that is used. */
export const caveat = localFont({
  src: [
    {
      path: "./fonts/caveat-latin-400.woff2",
      weight: "400",
      style: "normal",
    },
  ],
  variable: "--font-caveat",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  fallback: ["Segoe Print", "Bradley Hand", "cursive"],
});

/** Class string that exposes all four variables on the element it is applied to. */
export const fontVariables = [
  fraunces.variable,
  dmSans.variable,
  jetBrainsMono.variable,
  caveat.variable,
].join(" ");
