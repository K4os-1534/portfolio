# R2 verification report

The [R2 checklist](../../PLAN-V2.md#r2-checklist) tracks this phase. The
[visual review](../../VISUAL-REVIEW.md#r2-structure-and-navigation) records the
responsive captures and revision.

## Routes and compatibility

The paper navbar provides Home, Work, Credentials, Writeups, About, Download CV
and Contact. Work contains tools, projects and skills. Tool and project details
use `/work/tools/[slug]` and `/work/projects/[slug]`. The Contact panel uses
the existing alias and GitHub link. The recruiter pages and room illustration
have additional work scheduled in R3 and R4.

| Request                                     | Response                             |
| ------------------------------------------- | ------------------------------------ |
| `/blog` or any descendant                   | 301 to `/writeups`                   |
| `/security`                                 | 301 to `/`                           |
| `/tools`                                    | 301 to `/work`                       |
| `/tools/[slug]` and `/campaigns/[slug]`     | 301 to the corresponding Work detail |
| `/feed.xml`, GET and HEAD                   | 410 Gone                             |
| Unknown Work details and retired `/posts/*` | 404                                  |

## Migration and recovery

The R0 export verified against SHA-256 and row counts for all 17 tables. Its
dry run found zero eligible URLs, three missing `legacy_url` values, one
unmatched project reference and zero unmatched CTF references. The fresh seed
adds one labeled card. The existing Jekyll article URL returned HTTP 200 to a
header-only request.

The isolated copy exercised the forward migrations, relationship transfer with
one eligible fixture for both a project and CTF event, both reversal scripts,
row equivalence for legacy content, and a second forward migration. The primary
local database was left at its original schema.

1. Preserve and verify the original database archive and backup.
2. Apply `20261211022315_writeup_cards_access.sql`. Dry-run
   `node --import tsx scripts/convert-writeups.ts archive/pre-redesign`.
   Review the exact URLs and unmatched references before using `--apply`.
   Apply eligible cards before the retirement migration to retain linked IDs.
3. Apply `20261211022318_retire_content_access.sql`. The transaction snapshots
   old posts, timeline, project links and CTF references as JSON in
   `private.redesign_content_archive`, then transfers matched relationships and
   retires the old tables.
4. To reverse on a backed-up target, stop application writes. Run the SQL in
   `supabase/rollback/20261211022318_restore_legacy_content.sql` first, then
   `supabase/rollback/20261211022315_archive_writeup_cards.sql` with
   `psql -v ON_ERROR_STOP=1`. The second script archives the new card rows
   and relationships before removing their schema. Verify contents and reconcile
   migration history through the deployment's migration tooling. The
   `pre-redesign` tag provides the corresponding v1 app.
5. App Backup version 2 uses the card tables. Restore version 1 archives with
   the v1 app and schema. Keep the R0 JSON snapshot for recovery of legacy records.

## Retired features and coverage

Removed article pages, TOC, reading tools, post search, per-post OG images,
tags, Markdown rendering and editing, the Chirpy importer, RSS, Giscus, the
security page, timeline and dossier layouts. Removed the old sky, off-duty
scene and dossier motion scripts and styles. Production CSP now sends
`frame-src 'none'` and keeps the per-request nonce and same-origin policy.

Retired tests covered the old sidebar, dossier section order and lists, animated
scene effects and performance, article rendering, RSS, Giscus, Chirpy conversion,
scheduled posts and timeline validation. The replacement suite covers the new
routes, external card validation and publication, Contact keyboard behavior,
header policy and sample labeling. Existing tests still exercise theme and
motion preferences, no-JavaScript Home, responsive overflow, credential grids,
lightbox, media, CV, authentication, MFA, admin records and backups.

## Source checks

The production Turbopack build, TypeScript, ESLint, formatting and 129 unit
tests passed. The dependency audit found no known vulnerabilities.

## Browser tests

All 188 applicable public production cases passed across Chromium, Firefox
and WebKit. The runner recorded 34 browser-specific skips. Its deliberate
console-error control behaved as expected in each engine. The command time
limit interrupted the combined run during the WebKit shell checks. The
separate WebKit shell run passed 25 cases with one skip on the same build.

The production gallery is absent. The four development gallery tests passed,
covering both themes, axe, keyboard behavior and generated brand assets.
Work, Writeups, and both detail routes displayed their content with JavaScript
disabled in Chromium, Firefox and WebKit.

## Supabase and backup checks

All nine public integration tests passed on the isolated copy, including
Writeups publication, the two-line clamp, sample labeling, exact external link
attributes, and exclusion of drafts and unapproved hosts.

Supabase permissions, integrity, Storage, seed replay and generated artifacts
passed against the isolated local project. SQL covered all five roles across
the 10 content and relationship tables, CV versions and four operational
tables. HTTP integration exercised the three Storage buckets for each role.

The 27 admin tests passed across Chromium, Firefox and WebKit. They covered
MFA, role boundaries, record changes, publication, links, media, CV and the
version 2 export. The version 2 restore RPC reconstructed the 11 content
tables in a transaction on the isolated copy, with JSON row equality after
restoration.

## Visual review

Reviewed 168 production stills across four widths, both themes and both motion
settings, and three frames of the mobile sheet transition. The cover revision
and remaining illustration work are recorded in the visual review.
[Screenshot overview](redesign-r2-navigation.webp).

## R2 scope

The standalone sample preview remains usable with `PORTFOLIO_SAMPLE_DATA=1`.
The existing local data stack needs the R2 migrations to serve live content
with this branch. The room, final public-page polish, drag reorder and
character counters sit in R3, R4 and R6 respectively. Deployment, Lighthouse
budgets and the broader hardening review are tracked in R7 and R8. Test logs and
full screenshots are in the ignored local evidence directory
`test-results/redesign-r2/`.
