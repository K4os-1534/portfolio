import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";

import { PreferencesProvider } from "@/components/providers/preferences-provider";
import { TOKENS } from "@/lib/design/tokens.generated";
import { buildPreferencesInitScript } from "@/lib/preferences/init-script";
import { getSiteUrl, SITE } from "@/lib/site/config";
import { fontVariables } from "@/styles/fonts";

import "@/styles/globals.css";

/** Built once from this module's own constants. */
const PREFERENCES_INIT_SCRIPT = buildPreferencesInitScript();

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE.title,
    template: `%s — ${SITE.alias}`,
  },
  description: SITE.description,
  applicationName: SITE.alias,
  authors: [{ name: SITE.alias, url: getSiteUrl() }],
  creator: SITE.alias,
  publisher: SITE.alias,
  robots: { index: true, follow: true },
  // Nothing here is a phone number, an address or an email: do not auto-detect.
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: token("--bg") },
    { media: "(prefers-color-scheme: dark)", color: token("--bg", "dark") },
  ],
};

function token(name: string, theme: "light" | "dark" = "light"): string {
  const value = TOKENS[theme][name];
  if (value === undefined) throw new Error(`Design token ${name} is missing from ${theme}`);
  return value;
}

/**
 * Every route renders per request.
 *
 * The nonce-based Content Security Policy needs a fresh nonce for every
 * response, and a nonce in a cached page would be readable by anyone who
 * fetches that page, which defeats it. So this layout reads the request
 * headers, nothing can be prerendered, and the routes are explicitly allowed
 * to render per request. Speed comes from caching data, not HTML
 * (see DECISIONS D-08). Route handlers such as the feed and sitemap are not
 * affected and stay cacheable.
 */
export const instant = false;

/**
 * Root layout: the document itself. Everything that must exist on every page
 * lives here and nothing else does — fonts, the pre-paint preference script,
 * the preference runtime, the skip link and the paper grain. Page chrome
 * (navigation, footer) belongs to the layouts below this one.
 */
export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nonce = (await headers()).get("x-nonce");

  return (
    <html lang={SITE.locale} className={fontVariables} suppressHydrationWarning>
      <head>
        {nonce ? (
          <script
            nonce={nonce}
            // A constant string built from this repo's own constants. Nothing
            // from a request, a cookie or the database is ever interpolated.
            dangerouslySetInnerHTML={{ __html: PREFERENCES_INIT_SCRIPT }}
          />
        ) : null}
      </head>
      <body className="flex min-h-svh flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-toast focus:rounded-sm focus:border focus:border-line-strong focus:bg-surface-raised focus:px-4 focus:py-3 focus:font-medium focus:text-ink focus:shadow-md"
        >
          Skip to main content
        </a>
        <PreferencesProvider>{children}</PreferencesProvider>
        <div aria-hidden="true" data-paper-grain />
      </body>
    </html>
  );
}
