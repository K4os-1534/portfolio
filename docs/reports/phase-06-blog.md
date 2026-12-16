# Phase 6 · Intel reports and Chirpy migration

Verified locally on December 10, 2026.

The blog now has a searchable index, tag pages, formatted articles, article
navigation, canonical metadata, generated social images and RSS. Markdown is
parsed without raw HTML. URL checks gate local raster images and links. Shiki
renders code on the server, and KaTeX emits MathML with trusted features disabled.
The Mermaid renderer supports simple flowcharts with labelled nodes and edges.
Other Mermaid syntax is preserved as code.

The public routes query Supabase with its public key. Postgres decides when a
scheduled record is visible. Draft and future records stay out of the blog,
legacy redirects, RSS, sitemap and social-image endpoint. The legacy handler
returns HTTP 301 for an exact visible `/posts/<slug>/` alias with or without its
trailing slash.

## Migration evidence

The dry run read the adjacent Chirpy checkout at `9aaa16a`. It found two posts,
produced two distinct source-to-destination entries and resolved 17 local image
references. It reported zero unconverted syntax or missing assets. Both original
dates and their equivalent UTC instants were retained. Five images in the source
have empty alt text. They need description review before publication.

| Legacy path              | Destination            | Status |
| ------------------------ | ---------------------- | ------ |
| `/posts/path-traversal/` | `/blog/path-traversal` | 301    |
| `/posts/cap-machine/`    | `/blog/cap-machine`    | 301    |

The fixture test covers front matter, cover images, categories and tags, pins,
math and Mermaid flags, Liquid links, includes, prompt callouts and local image
rewrites. A second fixture writes private draft rows and a redirect map, then
checks the migrated WebP image orientation and the removal of EXIF metadata.

## Checklist evidence

| Requirement                 | Evidence                                                                                                                                                                                                                                                                                    |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Markdown and sanitization   | Unit tests inspect GFM tables, duplicate-safe headings, callouts, MathML, footnotes and Mermaid input. Browser checks cover code highlighting and local raster images. Raw tags, nested markup, event attributes, unsafe URL schemes, SVG and embedded styles are checked in unit fixtures. |
| Publication and legacy URLs | The unit suite checks the exact time boundary. A local scheduled row is hidden before its timestamp and appears once the database timestamp is in the past. The exact legacy alias returns 301 to the canonical article in both slash forms.                                                |
| RSS, sitemap and previews   | The browser integration parses the RSS item, checks the title, description, date, URL and GUID, verifies the sitemap and reads the PNG signature of the article’s social image.                                                                                                             |
| Search and tags             | Tests cover matches by title, tag and body, empty and unmatched queries, and the tag page.                                                                                                                                                                                                  |
| Reading and print           | Browser checks cover heading navigation and active section, reading progress, clipboard contents, image dialog keyboard and pointer controls, a horizontally scrolling code block at 360px, and print-specific styles.                                                                      |
| Accessibility and comments  | Axe scans the index, tag page and article. The comments integration uses a mocked Giscus frame to verify the widget and site-theme changes without contacting GitHub.                                                                                                                       |

## Verification results

- TypeScript, ESLint, Prettier and 113 unit tests passed.
- Ten production browser tests passed against the local Supabase stack. The role matrix, seed replay and schema drift checks passed.
- All 27 admin regressions passed across Chromium, Firefox and WebKit. A fresh backup restored 12 tables and both Storage objects with identical bytes.
- The full production browser run passed 230 tests across Chromium, Firefox and WebKit, with 34 existing skips. Both development gallery tests passed.
- The full dependency audit passed after both Markdown adapters were updated to use the patched KaTeX version. [KaTeX advisory](https://github.com/advisories/GHSA-238p-pmpm-9mq7)

The first regression run caught a WebKit hydration error in the sticky-navigation
test. Its trace shows the test inserting a spacer into the homepage before React
reported a mismatch. The test now measures sticky positioning while scrolling
the existing page. The position and height assertions are unchanged.

## Reproduction and scope

Run `pnpm check`, `pnpm db:check`, `pnpm test:db`,
`pnpm exec playwright test -c playwright.public-db.config.ts` and
`pnpm test:e2e`. Run the Chirpy CLI in dry-run mode against the old checkout.
The banner, publish steps, comment configuration and redirect deployment are
documented in the README. [Blog setup and migration](../../README.md#intel-reports-and-chirpy-migration)

The migration used the local Chirpy checkout. Real posts and images stayed in
the source checkout. The old site's availability, live GitHub Discussions,
hosted redirects and hosted publication were outside the local run.
