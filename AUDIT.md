# Redesign v2 baseline audit

The `pre-redesign` tag identifies the Phase 7 application at `7a116fd`. This inventory records
the current code and its planned disposition on `redesign-v2`. The redesign changes below
begin after R0. See [the execution plan](PLAN-V2.md) and [the decisions log](DECISIONS.md).

## Routes and request handling

| Current surface                                                                 | Disposition                                                                                                                                                                                                                                      |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/` and the root and public layouts                                             | Modify. Replace the dossier with the room and give the public layout the new navigation, footer and preferences controls. Keep metadata, font loading, skip link and first-paint preferences.                                                    |
| `/tools`, `/tools/[slug]`, `/campaigns/[slug]`                                  | Replace with `/work`, `/work/tools/[slug]` and `/work/projects/[slug]`. Keep permanent redirects and preserve detail slugs.                                                                                                                      |
| `/credentials` and its loading boundary                                         | Modify. Preserve filters, search, sort, evidence links and the accessible lightbox. Add the featured CPTS presentation, print layout and restyled placeholders.                                                                                  |
| `/blog`, `/blog/[slug]`, `/blog/tags/[tag]`, `/blog/[slug]/opengraph-image.png` | Remove rendered blog surfaces. Redirect `/blog` and its descendants permanently to the new `/writeups` index.                                                                                                                                    |
| Chirpy aliases such as `/posts/[slug]`                                          | Replace database-dependent, exact legacy matching with an audited compatibility map for known published URLs, where any exist.                                                                                                                   |
| `/security`, `/.well-known/security.txt`                                        | Redirect the page permanently to `/`. Keep the text file route and update its policy reference.                                                                                                                                                  |
| `/feed.xml`                                                                     | Replace feed generation with HTTP 410. Remove internal feed links and discovery metadata.                                                                                                                                                        |
| `/about`, Contact                                                               | Add About and a contact dialog reachable from public navigation and relevant calls to action.                                                                                                                                                    |
| `/500`, not-found, public and global error boundaries                           | Keep the entry points and modify the visual states, retry and recovery actions.                                                                                                                                                                  |
| `/design`                                                                       | Modify the development gallery. Preserve development-only access and noindex metadata.                                                                                                                                                           |
| `/cv`, `/media/[...key]`                                                        | Keep inline/download CV behavior and the published-media checks. Keep the sample CV explicitly identified as such.                                                                                                                               |
| `/robots.txt`, `/sitemap.xml`                                                   | Modify emitted public paths, removing report articles, tags, feed and the security page. Verify admin and gallery exclusions.                                                                                                                    |
| `/api/search`                                                                   | Modify. Remove post search and retain supported tool, project and credential lookups.                                                                                                                                                            |
| `/api/revalidate`                                                               | Keep the secret and request checks. Update cache targets as routes and data change.                                                                                                                                                              |
| Internal `/admin`, configured admin path, `/api/admin/[operation]`              | Keep proxy and API authentication, then modify the editor and dashboard. Existing operations are `login`, `mfa-status`, `mfa-enroll`, `mfa-verify`, `logout`, `save`, `delete`, `reorder`, `upload`, `publish-cv`, `backup` and `relationships`. |
| `proxy.ts`, `next.config.ts`                                                    | Modify redirects and CSP. Keep the private admin rewrite, request classification, HTTPS and defensive headers. Mutations use route handlers. The baseline has no Next Server Actions.                                                            |

## Components and implementation modules

File names below omit extensions. All paths in a row are relative to its directory.

| Directory              | Keep or modify                                                                                                                                                | Remove after consumers are migrated                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `components/admin`     | Modify `api`, `auth`, `editor`, `maintenance` for the new visual system, Writeups, previews, sample controls and counts. Preserve auth and upload behavior.   | Post Markdown and timeline editor branches.                                           |
| `components/blog`      | Reuse relevant accessibility behavior in the credential lightbox or new cards where needed.                                                                   | `article`, `comments`, `diagram`, `index`, `reading`.                                 |
| `components/layout`    | Modify `brand`, `mobile-menu`, `preference-controls`, `section-nav` for route navigation and Contact.                                                         | `scroll-spy` and sticky dossier navigation.                                           |
| `components/motion`    | Replace the artwork and implementation in `avatar-frame`. Retain useful viewport and preference logic in `scope`.                                             | `cursor-light`, `sky-band`, `target`, `title-card`.                                   |
| `components/providers` | Keep `preferences-provider`.                                                                                                                                  | —                                                                                     |
| `components/sections`  | Modify `credential-wall`, `dossier-error`, `record-page`, `tool-grid` for the new pages and states. Rename where existing names describe the retired dossier. | `dossier`, `scenes` once the room, page renderers and states replace their consumers. |
| `components/ui`        | Modify `button`, `card`, `chip`, `section-header`, `theme-toggle`, `motion-toggle`. Keep `copy-usage` behavior and restyle it.                                | —                                                                                     |
| `lib/admin`            | Keep `auth`, `request`, `session`. Modify `backup`, `config`, `content`, `forms`, `uploads` for the new data shape and validate old archive handling.         | Post-specific methods after compatible backup and migration paths exist.              |
| `lib/blog`             | Preserve approved legacy destinations in the compatibility map and optional dry-run adapter.                                                                  | `chirpy`, `comments`, `legacy`, `markdown`, `migrate-chirpy`, `posts`, `source`.      |
| `lib/design`           | Keep `color`, `contrast`, `contrast-report`, `generate`, `tokens`; update `contrast-pairs` and regenerate `tokens.generated`.                                 | Retired palette aliases after usage reaches zero.                                     |
| `lib/motion`           | Modify `budget` and `preferences` to cover shared wind and depth-plane effects.                                                                               | `sky`.                                                                                |
| `lib/preferences`      | Keep `dom`, `init-script`, `motion`, `store`, `theme`. Verify flash-free theme and motion selection.                                                          | —                                                                                     |
| `lib/site`             | Modify `config`, `credentials`, `sections`; keep `request`, `status-response`, `status`.                                                                      | Dossier section metadata after route navigation is in place.                          |
| `lib/supabase`         | Keep `client`, `cv`; modify `public` queries and search shapes.                                                                                               | Legacy post and timeline queries.                                                     |
| Other libraries        | Keep `lib/cn`. Modify `lib/content/sample-data` and `lib/security/csp`.                                                                                       | Giscus directives and sample dossier copy.                                            |
| `styles`               | Modify `globals.css`, `tokens.css`, `motion.css`. Keep local font assets, documented licenses and the font loader.                                            | `prose.css` and article styles once their remaining selectors are unused.             |

## Database, policies and administration

The pre-change export is at `archive/pre-redesign/manifest.json` and lists 17 table files with
row counts and SHA-256 checksums. The local archive is ignored by Git. It covers 13 public
tables, two private application tables, storage bucket definitions and the object catalog.
The snapshot contained zero Auth users, admin allowlist entries and storage objects.
Supabase's other Auth and session catalogs are outside the application content snapshot.

| Existing tables                                                                           | Disposition                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public.profile`, `skills`, `certifications`, `ctf_events`, `tools`, `campaigns`, `links` | Keep. Add missing sample flags. Review publication defaults, and migrate `ctf_events.writeup_post_id` before dropping `posts`. Keep campaign records as the project backing data. |
| `public.campaign_tools`                                                                   | Keep its tool links and publication checks.                                                                                                                                       |
| `public.posts`, `timeline_events`                                                         | Archive before dropping. Add `blog_cards` with validated external URL, publish flag, sample flag, sort order, optional cover/tag and timestamps.                                  |
| `public.campaign_posts`                                                                   | Migrate accepted links to `campaign_blog_cards` before dropping the old join. Record unmatched links in the dry run.                                                              |
| `public.cv_versions`, `audit_log`                                                         | Keep and verify existing role restrictions, CV version selection and mutation evidence.                                                                                           |
| `private.admin_allowlist`, `private.rate_limits`                                          | Keep outside the exposed API. Preserve AAL2 and rate-limit requirements.                                                                                                          |
| `storage.buckets`, `storage.objects`                                                      | Keep bucket restrictions. Audit how uploaded Writeup covers participate in the published-media rule.                                                                              |

Existing `published_rows` and `admin_access` policies cover 11 content and relationship tables.
The public read predicates account for publication, scheduled posts and visible relationship
endpoints. Keep the policy intent and replace the predicates that depend on posts or timeline
with published-card visibility. Keep `admin_access` on `cv_versions`, `audit_reader` on
`audit_log`, and `published_media` and `admin_media` on `storage.objects`. The private
tables have no public policy. Regenerate `supabase/policies.sql` and
`supabase/types/database.ts` from the migrated schema.

Keep the RPCs for admin identity and assurance level, rate limiting, CV publication,
certificate reorder, and restore. Update the campaign relationship RPC and backup format.
Add narrowly granted reorder and sample-hide operations with audit events. Use the existing
auth boundary for the login and MFA screens. Restyle Dashboard, Profile, Skills, Certifications,
CTF Events, Tools, Campaigns, Links, CV, Audit and Backup. Replace Posts with Writeups and remove
Timeline. Check unsaved changes, preview, limits, covers, keyboard reorder and publish controls.

## Scripts, dependencies and configuration

| Surface                                                                                                                                                       | Disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package scripts `dev`, `build`, `start`, `typecheck`, `lint`, `format`, `format:check`, `test`, `test:watch`, `test:coverage`, `test:e2e`, `check`, `prepare` | Keep. Update test routing or selectors as behaviors change.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `design:contrast`, `design:sync`, `scripts/contrast-report.ts`, `scripts/sync-tokens.ts`                                                                      | Keep and update the token contract and contrast pairs.                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `db:types`, `db:export-policies`, `db:seed`, `db:check`, `test:db` and scripts `db-artifacts`, `seed`, `test-db`, `test-storage`                              | Keep and update fixtures, artifact generation, table coverage and role coverage.                                                                                                                                                                                                                                                                                                                                                                                              |
| `scripts/restore-backup.ts`, `scripts/migrate-chirpy.ts`                                                                                                      | Update restore with explicit archive version handling. Replace Chirpy import with an optional dry-run-first card converter.                                                                                                                                                                                                                                                                                                                                                   |
| Foundation and database workflows, Lighthouse config, commit hooks and format/lint config                                                                     | Keep. Update build targets, secret-scan and Lighthouse evidence and raw-color checks as needed.                                                                                                                                                                                                                                                                                                                                                                               |
| Runtime dependencies to keep                                                                                                                                  | `@supabase/supabase-js`, `fflate`, `motion`, `next`, `pdf-lib`, `react`, `react-dom`, `sharp`, `zod`.                                                                                                                                                                                                                                                                                                                                                                         |
| Runtime dependencies to remove after verifying imports                                                                                                        | `@giscus/react`, `fuse.js` if unused after retiring post search, `lucide-react` after original icons cover its consumers, `react-markdown`, `rehype-katex`, `remark-gfm`, `remark-math`, `remark-parse`, `shiki`, `unified`, `yaml`.                                                                                                                                                                                                                                          |
| Development dependencies                                                                                                                                      | Remove `@types/mdast` with the Markdown pipeline. Keep `@axe-core/playwright`, both `@commitlint` packages, `@playwright/test`, `@tailwindcss/turbopack`, `@types/node`, `@types/react`, `@types/react-dom`, `@typescript-eslint/eslint-plugin`, `@vitest/coverage-v8`, `eslint`, `eslint-config-next`, `eslint-plugin-better-tailwindcss`, `husky`, `jsdom`, `lint-staged`, `prettier`, `prettier-plugin-tailwindcss`, `tailwindcss`, `tsx`, `typescript`, `vite`, `vitest`. |
| Existing environment names to keep                                                                                                                            | `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `PORTFOLIO_SAMPLE_DATA`, `PORTFOLIO_REVALIDATE_SECRET`, `SUPABASE_SECRET_KEY`, `PORTFOLIO_PUBLIC_CV_PATH`, `PORTFOLIO_PUBLIC_CV_SHA256`, `ADMIN_PATH`, `ADMIN_SESSION_KEY`. Test configs also read `CI` and `PHASE`.                                                                                                                                                              |
| Environment names to remove or add                                                                                                                            | Remove `GISCUS_REPOSITORY`, `GISCUS_REPOSITORY_ID`, `GISCUS_CATEGORY_ID`. Add `BLOG_ALLOWED_HOSTS` and `SHOW_SAMPLE_BADGES`.                                                                                                                                                                                                                                                                                                                                                  |

## Test inventory

| Baseline suites                                                                                                                                                      | Disposition                                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/e2e/{dossier-lists,dossier,navigation,preferences,shell}.spec.ts` and `fixtures.ts`                                                                           | Rewrite dossier assertions against the new routes and sample data. Preserve browser matrix, no-JS behavior, theme checks and overflow coverage.                            |
| `tests/a11y/axe.spec.ts`, `tests/gallery/design.spec.ts`                                                                                                             | Update route and state coverage. Add the v2 screenshot matrix and test keyboard and focus behavior.                                                                        |
| `tests/public-db/{grids,portfolio}.spec.ts`                                                                                                                          | Keep credential filters, lightbox, copy, published-only reads and status checks. Replace article/RSS assertions with redirect, 410, allowlist and card checks.             |
| `tests/admin/admin.spec.ts`                                                                                                                                          | Keep auth, assurance levels, request protection, upload, backup and other CRUD. Replace Posts and Timeline assertions with Writeups, reorder, publish and sample controls. |
| `tests/motion/{effects,performance}.spec.ts`, `tests/motion-dev/sky.spec.ts`, `tests/unit/motion/sky.test.ts`                                                        | Keep motion preference, render, budget and no-JS contracts. Replace sky and title-card cases with shared wind, pause, scene-depth and degradation coverage.                |
| `tests/unit/blog/{chirpy,rendering}.test.*`                                                                                                                          | Remove renderer and import cases. Add converter, URL, length, visibility and CSP cases.                                                                                    |
| `tests/unit/{admin/validation,content/dossier,site/credentials,ui/button}.test.ts`                                                                                   | Update data, copy and design assertions. Preserve validation and credential behavior.                                                                                      |
| `tests/unit/design/{color,contrast,guards,tokens,type-scale}.test.ts`, `tests/unit/preferences/{init-script,preferences}.test.ts`, `tests/unit/security/csp.test.ts` | Keep the coverage and update palette, motion and CSP expectations.                                                                                                         |
| `tests/support/{serve-https,verify-backup-restore}.ts`, `supabase/tests/{access,integrity}.sql`                                                                      | Keep HTTPS and restore checks. Update archive version and test each changed table, relationship and storage role.                                                          |
| `playwright*.config.ts`, Vitest config, database and foundation CI                                                                                                   | Keep suites runnable independently. Extend page/state matrix without removing baseline coverage for surviving features.                                                    |

## Color inventory

A case-insensitive exact search of the `pre-redesign` tree found no `#D8DDC5` usage. The v2
brief names it explicitly. The comparable light-theme token is `--sage-subtle: #D9DFC6`.
Indirect usages include brand and mobile navigation, active nav, button and chip states,
avatar and credential treatments, loading states, and preference switches. Trace these through
`styles/globals.css`, `styles/tokens.css`, generated tokens and the component utility classes.

A case-insensitive hexadecimal-color scan of tracked baseline text found these matching lines:

| Path                                                 | Lines |
| ---------------------------------------------------- | ----: |
| `DESIGN.md`                                          |    75 |
| `K4os Portfolio Master Build Prompt for AI Agent.md` |     9 |
| `lib/design/tokens.generated.ts`                     |    56 |
| `styles/tokens.css`                                  |   104 |
| `tests/unit/design/color.test.ts`                    |     4 |
| `tests/unit/design/contrast.test.ts`                 |     1 |
| `tests/unit/design/guards.test.ts`                   |     5 |
| `tests/unit/design/tokens.test.ts`                   |    19 |

The R1 color check must verify both direct literals and old semantic usages. Color fixtures,
historical specifications and generated token output should stay distinguishable from visual
implementation literals.

The three existing buckets are `portfolio-public` (anonymous read),
`portfolio-drafts` (admin only) and `portfolio-cv` (private PDFs, with the app serving the
selected public version). Review the draft-to-published cover flow before allowing files under
the public bucket. A hidden card cannot make an already public asset private.

Three local post rows were archived and none carried a legacy URL. The external blog base
in the existing sample config is `https://k4os-1534.github.io/`. Confirm the exact source of
each external article URL before seeding it. The optional converter must report rows it skips.

### Reproduce the hex scan

```sh
git grep -inI '#D8DDC5' pre-redesign
git grep -inEI '#([0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{4}|[0-9a-f]{3})([^[:alnum:]_-]|$)' pre-redesign
git grep -inE 'd9dfc6|sage-subtle|sage-wash|sage/' pre-redesign -- app components lib styles
```

The first command exits 1 for zero matches. The second emits the source line for each
match in the tagged tree.
