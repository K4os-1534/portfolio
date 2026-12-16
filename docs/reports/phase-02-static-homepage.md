# Phase 2 · Static homepage

Verified locally on December 10, 2026. Phase 2 passed its static sample-data gate.

| Final check                        | Result                                                                                                                                                                                         |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production build and browser suite | 230 passed in 3.5 minutes across Chromium, Firefox and WebKit, with zero unexpected failures.                                                                                                  |
| Project-specific skips             | 32 duplicate viewport-matrix cases run in Chromium only. Two failed-resource console controls apply only to Chromium. The baseline axe checks and linked-page checks ran on all three engines. |
| Development gallery                | Both light and dark axe scans passed.                                                                                                                                                          |
| Source checks                      | Strict typechecking, ESLint and Prettier passed. Vitest passed all 100 tests across 10 files.                                                                                                  |

## Delivered

The homepage renders twelve report sections and the footer from server-rendered components.
The sidebar, mobile menu and footer share section IDs. The active link follows the section
crossing the upper 30% of the viewport. Navigation, PDF download and record links work with
ordinary anchors. The static hillside, steaming cup and sleeping cat use original SVG artwork.

The brief supplies K4os’s alias, location, semester, certification and job interests. Practice
skills, tools, campaign, CTF certificate preview, posts, timeline entries and derived counts
carry visible SAMPLE labels. The typed fixtures live in `lib/content/sample-data.ts`.
The sample dossier is one page, uses the alias, and downloads with a friendly filename.
Poppler rendered it for visual inspection. Its PDF information contains no author, creator,
producer, creation date or metadata stream.

The four font subsets are embedded. The SHA-256 of the downloaded PDF matched the local artifact
(`83a870c59c73cb2bd9df0bfda92927e7c59cb4483e842dc23ca14db077ecfc32`).

## Checklist evidence

[Light and dark viewport captures at the five required widths](phase-02-responsive.webp)

| Requirement               | Evidence                                                                                                                                                                                                                                                                             |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Section order and anchors | Unit tests specify the fragment order. Browser tests compare the rendered main sections and footer to the shared configuration, inspect every local link target and exercise scroll-spy in both directions.                                                                          |
| Responsive review         | Reviewed the first screen and the full homepage at 360, 768, 1024, 1440 and 1920px in both themes. Cards stack on narrow screens, the menu replaces the sidebar, and sample labels stay with their records. Browser checks also cover 320, 390 and 1280px.                           |
| List extremes             | The actual server components render 0, 1 and 100 fixture rows with long unbroken names at 320px. Tests check empty messages, per-section counts, skill grouping, the three-report preview, the full archive and horizontal overflow.                                                 |
| Keyboard navigation       | Tab traversal covers the visible controls on the mobile and desktop layouts and inside the open menu. The suite also checks the skip link, Escape, focus restoration, focus containment and 44px targets.                                                                            |
| Landmarks and headings    | Browser checks require one main landmark, one top-level heading, a contentinfo footer, logical heading levels and a working skip link.                                                                                                                                               |
| Accessibility             | Chromium checks all eight widths in both themes. The cross-engine baseline checks both themes, the menu and focused controls. Linked HTML pages have their own axe scans.                                                                                                            |
| JavaScript disabled       | The server response includes every section, the footer, working native links and the CSS system-theme fallback. Script-dependent controls are hidden.                                                                                                                                |
| Recruiter paths           | From the summary, the sample PDF and featured case study take one click. The contact section and GitHub profile take two. The credentials section and official HTB verifier take two. Individual certificate validation still requires the owner’s credential URL or certificate ID. |
| Sample labeling           | Browser checks inspect the sample cards and all three derived count chips. Sample detail pages and the PDF identify themselves. The supplied CPTS qualification is displayed separately from the sample CTF record.                                                                  |

## Reproduction

Run `pnpm check`, `pnpm test:e2e --workers=2` and
`pnpm exec playwright test -c playwright.gallery.config.ts`. On the Ubuntu 26.04 workstation,
use the WebKit compatibility directory described in the Phase 1 report. Responsive captures
are written to `test-results/screenshots/<engine>/`. The gallery configuration checks the
development-only route separately.

## Publication dependencies

The real CV, owner-specific HTB verification link, private contact preferences, tool repositories,
certificate images and remaining handles still need owner input. The static site identifies these
gaps. Its feed link opens the existing blog's Atom feed, which returned HTTP 200 and parsed as XML.
The database, hosted deployment and production content are outside this phase.
