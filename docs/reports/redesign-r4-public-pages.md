# R4 verification · Public pages

December 15, 2026

## Public experience

- **Home** keeps the wide and portrait room compositions and adds CPTS, CTF event and tool chips. The catalog reads use the public Supabase client and the existing revalidation tag. Published owner records take precedence over labeled samples in each count. The sample preview still runs with `PORTFOLIO_SAMPLE_DATA=1`.
- **Work** shows illustrated tool cards with status, projects and skill tiles with evidence. Tool detail pages place the approved image or video first when available. They include feature chips, copyable usage where provided, requirements, releases, repository and responsible-use copy. Project detail pages preserve the published relationships to tools and writeups.
- **Credentials** features the owner CPTS record when one is published. The sample entry opens a verification-pending dialog with the official HTB verifier. The CTF wall retains search, filters, sort, lazy thumbnails, captions, keyboard and swipe navigation, and deep links. The print stylesheet gives the credentials their own paper layout.
- **Writeups and About** use the published card and profile data. The Writeups cards retain their exact external article destinations and supply a blog link when the catalog is empty. About uses a 52-word first-person bio drafted from the project brief until an owner bio is published. Published profile links appear for the supported services.
- **Contact** opens as a letter from the navbar or About. It requests public, non-sample link data on demand from `GET /api/contact`, which sends `Cache-Control: no-store` and `X-Robots-Tag: noindex`. The browser assembles the mailto link when the visitor selects **Show email address**. GitHub remains available when no address is configured or the request fails. [Contact configuration](../../README.md#public-contact)
- **States** include the curious 404 avatar, error art, a blinking-pose loading panel, skeleton bars and a shrug for empty collections. The navigation panel appears on pending client transitions. Direct navigation without JavaScript receives the complete credentials page. The search controls become interactive after hydration.

## Recruiter paths

| Destination | Path from Home                                                    |
| ----------- | ----------------------------------------------------------------- |
| CV          | **Download CV**                                                   |
| Contact     | **Contact** on desktop or **Menu → Contact** on mobile            |
| CPTS        | **Credentials → Verify Certified Penetration Testing Specialist** |
| Project     | **See my work → Open project**                                    |

## Visual review

The Playwright matrix contains 304 captures across 390, 768, 1440 and 1920 px,
both themes and both system motion preferences. It includes 48 captures from
the isolated database for the certificate lightbox and empty catalogs. The
initial review led to
shorter portrait stat labels, an Ember edge on the Contact letter, and a
leaner credentials print layout. Both one-page A4 PDFs retained the CPTS and CTF
text. Browser checks retained the content and hid the navbar, filters and footer
in print. [Visual review](../../VISUAL-REVIEW.md#r4-public-pages)

## Verification

WebKit exposed a search input that accepted typing before its React handlers
were ready. The credentials filters now wait for hydration. The final browser
checks exercised the cleared and filtered states as well as print.

- `pnpm check` passed TypeScript, ESLint, Prettier and all 131 Vitest cases,
  including token drift and the raw-color guard. The print ink and paper pair
  measured 16.03:1. Room and brand assets passed their generation checks. The
  compressed room, avatar and grain bundle remains 37,481 bytes.
- The production build succeeded with sample data and with Supabase. The
  production browser suites passed 209 cases across Chromium (81), Firefox
  (64) and WebKit (64). Firefox and WebKit had 17 configured capability skips
  each for Chromium-only checks. The runs covered keyboard navigation, strict
  CSP, both themes, no-JavaScript rendering, responsive widths, and axe.
- All five development gallery cases passed, including axe checks in both
  themes. Browser, database and source logs are under `test-results/redesign-r4/`.
- All ten live public browser cases passed on the isolated database. The cases
  cover revalidation, private email exclusion, owner CPTS precedence,
  demo media, filtering, lightbox focus and navigation, clipboard, CV integrity,
  and 0, 1 and 100 catalog rows at 320 px.
- The isolated Supabase copy passed SQL policy and integrity checks, seed replay,
  typed schema and generated policy drift checks, and the API role matrix for
  11 tables and three storage buckets.
- The public GitHub profile, blog index, seeded article destination and official
  HTB verifier returned HTTP 200 for HEAD requests on December 15, 2026.

## Owner content

The bundled CV, tool examples, project, skills, CTF detail and writeup metadata
still use the labeled fixtures. An individual CPTS verification URL, an owner
email address and any additional profile URLs can be published when supplied.
The approved CV is served through the existing CV route when configured. The
supplied sample content and instructions for replacing it are inventoried in
the [samples report](../../SAMPLES-REPORT.md).
