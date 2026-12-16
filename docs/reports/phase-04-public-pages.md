# Phase 4 · Public data and secondary pages

The homepage, credentials, tools, campaign details and report previews use typed Supabase queries under the publishable key. Next caches the public result under one publication tag. An authenticated revalidation request expires the tag, and time-based refresh covers scheduled publication. The standalone preview uses labeled fixtures when explicitly enabled.

The certificate wall supports combined year, platform, event and rank filters, search, sorting and accessible certificate previews. Tool pages display published usage, requirements, releases and demo media. Campaigns show lessons and linked tools and reports. Public media passes through a same-origin handler that reads the public bucket. The CV route publishes a reviewed file from the private bucket when its digest matches the approved version. The bundled sample PDF remains available while the owner’s CV is pending.

## Verification results

Verified locally on December 10, 2026.

- All nine public integration tests passed against local Supabase.
- The three-engine regression run passed 230 browser tests with 34 intentional skips. Both development-gallery axe checks passed. The six focused credential and recruiter-route tests passed across all three engines after the CPTS card was added.
- The three migrations applied to a fresh database. The five-role table and Storage matrix, seed replay and generated artifact checks passed.
- TypeScript, ESLint and Prettier passed. Vitest passed all 102 tests. The high-severity dependency audit reported no known vulnerabilities.
- A separate production instance with Supabase unavailable returned HTTP 500 for a tool detail request. The response included the themed error message and the home link.

## Checklist evidence

| Requirement                         | Local verification                                                                                                                                                                                                                                                  |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Route handlers                      | Exercised search, media, CV, RSS, security.txt and revalidation with valid, invalid and oversized requests. The tests verified the approved private CV bytes, rejected a changed object, and confirmed the CV path is unavailable through the public media handler. |
| Credential filters, search and sort | Unit tests checked combined facets, case-insensitive search, missing ranks, sort order and empty input. Chromium exercised all four facets together, the no-results message and clearing filters against local Supabase rows.                                       |
| Lightbox                            | Verified keyboard focus containment, Escape, arrow keys, a synthesized swipe, descriptive image text, captions, a direct fragment URL and focus restoration.                                                                                                        |
| Empty and large grids               | Rendered the production credential and tool grids with zero, one and 100 long-title rows at 320px. The homepage and report archive retain their volume tests.                                                                                                       |
| Security contact                    | Checked required fields, HTTPS Canonical and Contact values, UTF-8 plain text and an ISO 8601 expiry under one year away. The README records the expiry date.                                                                                                       |
| Sitemap and robots                  | Verified the advertised sitemap URL, public entries and exclusions for the configured admin path, `/admin` and `/design`.                                                                                                                                           |
| Error states                        | An unmatched URL and a draft detail URL returned HTTP 404. The record check runs before Next.js can stream a page. The themed `/500` preview and application error boundary share an error screen with a route home.                                                |
| Counts and profile date             | Added a public tool and edited the profile in Supabase. Revalidation made the count, profile copy and database date visible. The draft stayed absent from the detail page, search and RSS. After publication it appeared in the feed with XML escaping.             |
| Accessibility                       | Checked the new and updated HTML routes in both themes, with an additional axe scan of the open lightbox.                                                                                                                                                           |

The security contact format and HTTPS fields were checked against [RFC 9116](https://www.rfc-editor.org/rfc/rfc9116.html).

## Reproduction

Run `pnpm check`, `pnpm test:e2e` and `pnpm exec playwright test -c playwright.gallery.config.ts`. With a dedicated seeded Supabase project running locally, execute `pnpm db:check`, `pnpm test:db` and `pnpm exec playwright test -c playwright.public-db.config.ts`. The integration suite configures the production build with the local publishable key and provisions temporary rows and Storage objects. The local setup is in the [README](../../README.md).

The hosted database, deployment and GitHub Actions execution remain unverified. The owner’s CV, individual CPTS verification URL, certificate images and demo files are pending. The credentials wall shows the CPTS record and links to HTB’s official verification portal while the individual URL is pending. The report archive and RSS route cover public data in this phase. The full blog and feed features belong to Phase 6.
