/** Where the site lives and what it is called. */

/**
 * The public address of the site, from one environment variable.
 *
 * Adding a custom domain later is a change to `NEXT_PUBLIC_SITE_URL` and
 * nothing else: every canonical URL, sitemap entry, Open Graph
 * image URL and redirect target is built from this function.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return "http://localhost:3000";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error(`NEXT_PUBLIC_SITE_URL is not a valid URL: ${JSON.stringify(raw)}`);
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new Error(`NEXT_PUBLIC_SITE_URL must use http or https, got ${url.protocol}`);
  }
  // A path or query on the site URL would be silently prepended to every
  // relative link, so refuse it rather than guess.
  if ((url.pathname !== "/" && url.pathname !== "") || url.search || url.hash) {
    throw new Error(
      `NEXT_PUBLIC_SITE_URL must be an origin with no path, got ${JSON.stringify(raw)}`,
    );
  }
  return url.origin;
}

/** Turn a site-relative path into an absolute URL. */
export function absoluteUrl(path: string): string {
  if (!path.startsWith("/")) {
    throw new Error(`absoluteUrl expects a path starting with "/", got ${JSON.stringify(path)}`);
  }
  return new URL(path, `${getSiteUrl()}/`).toString();
}

export const SITE = {
  /** The only name used anywhere in public. */
  alias: "K4os",
  title: "K4os | Red Team Portfolio",
  description:
    "Tools, projects, credentials and writeups from K4os, a red team student in Pakistan.",
  locale: "en",
  author: "K4os",
} as const;

export const NAVIGATION = [
  { href: "/", label: "Home" },
  { href: "/work", label: "Work" },
  { href: "/credentials", label: "Credentials" },
  { href: "/writeups", label: "Writeups" },
  { href: "/about", label: "About" },
] as const;

export const toolHref = (slug: string) => `/work/tools/${slug}`;
export const projectHref = (slug: string) => `/work/projects/${slug}`;
