# K4os Portfolio — Build Plan

> Single source of truth for what gets built, in which order, and what evidence counts as "done".
> Judgment calls live in [`DECISIONS.md`](./DECISIONS.md). Per-phase verification reports live in
> `docs/reports/`. If this file and a chat message disagree, this file wins — update it here first.

- **Owner:** K4os (alias only — no real name anywhere in this repo)
- **Started:** 2026-12-05
- **Spec:** [`K4os Portfolio Master Build Prompt for AI Agent.md`](./K4os%20Portfolio%20Master%20Build%20Prompt%20for%20AI%20Agent.md)
- **Status legend:** `[ ]` not started · `[~]` in progress · `[x]` done with evidence (see the linked report)

---

## 1. What "done" means

A production-grade personal portfolio, styled as a cozy threat-actor profile in a painterly
slice-of-life skin, that (1) shows skills, (2) helps land a red team internship or job, (3) builds
community. UI/UX first. Serious, scannable content; soft, warm presentation.

Hard rules that apply to every phase:

1. **No placeholders pretending to be real.** No invented certificates, scores, ranks, CVEs,
   employers, quotes or statistics. Seed content is labelled `SAMPLE` and replaceable from the admin panel.
2. **No dead UI.** Every control works and has hover / focus / active / disabled / loading / error states.
3. **Evidence, not claims.** A unit is "done" only when the relevant checks were run and the output recorded.
4. **Never weaken a test to make it pass.** Fix the code or, if genuinely blocked, record it as a known issue.
5. **Say what was not verified.** Anything this machine cannot prove is listed as such with steps to verify it.

---

## 2. Environment facts (probed 2026-12-05)

These were measured on this machine, not assumed. Re-probe if the build moves elsewhere.

| Item             | Value                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| OS / kernel      | Linux 7.0.0-44-generic x64, 8 cores, 14 GB RAM                                                                                        |
| Node             | v24.21.0 via nvm (`~/.nvm/versions/node/v24.21.0/bin`, user-writable)                                                                 |
| pnpm             | 12.26.0 — **was not installed**; installed globally via `npm i -g pnpm@12.26.0` into the nvm dir (no sudo)                            |
| Git              | 2.53.0. Global author identity is **not** the alias → this repo uses a repo-local `K4os` identity                                     |
| Docker           | 29.10.1 + Compose v5.8.1, daemon running. Docker Hub, `public.ecr.aws`, `ghcr.io` all reachable (test pull: 11 s)                     |
| Postgres         | No host `psql`. Image `postgres:18` is cached locally. Supabase Postgres comes from `supabase start`                                  |
| Supabase project | **None.** No Supabase env vars, no `.env` file. All database / auth / storage verification runs against a local stack                 |
| Browsers         | Snap Chromium present. Playwright-managed browsers to be installed                                                                    |
| Network          | npm registry, GitHub reachable                                                                                                        |
| Existing blog    | Jekyll + Chirpy, `K4os-1534/K4os-1534.github.io`, branch `main`, 2 posts: `2026-10-20-path-traversal.md`, `2026-11-22-cap-machine.md` |

### npm `latest` on 2026-12-05, and what we pin

| Package                            | `latest`         | Pinned    | Why                                                                                                         |
| ---------------------------------- | ---------------- | --------- | ----------------------------------------------------------------------------------------------------------- |
| next                               | 16.5.0           | 16.5.0    | —                                                                                                           |
| react / react-dom                  | 19.3.1           | 19.3.1    | —                                                                                                           |
| typescript                         | **7.0.2**        | **6.0.3** | `typescript-eslint` 8.74.0 and `eslint-config-next` 16.5.0 both peer `typescript >=4.8.4 <6.1.0`. See D-001 |
| tailwindcss / @tailwindcss/postcss | 4.3.5            | 4.3.5     | CSS-first config (`@theme`). See D-004                                                                      |
| framer-motion                      | 15.0.1           | 15.0.1    | Not deprecated; supports React 19. See D-020                                                                |
| @supabase/supabase-js              | 2.120.0          | 2.120.0   | —                                                                                                           |
| @supabase/ssr                      | 0.12.7           | 0.12.7    | peer `@supabase/supabase-js ^2.114.0`                                                                       |
| supabase (CLI)                     | 3.5.0            | 3.5.0     | —                                                                                                           |
| zod                                | 4.6.7            | 4.6.7     | —                                                                                                           |
| vitest                             | 5.1.2            | 5.1.2     | —                                                                                                           |
| @playwright/test                   | 1.65.2           | 1.65.2    | —                                                                                                           |
| eslint / eslint-config-next        | 10.16.0 / 16.5.0 | same      | Flat config only. See D-002                                                                                 |
| pnpm                               | 12.26.0          | 12.26.0   | `packageManager` field                                                                                      |

Other versions are pinned at install time and recorded in `pnpm-lock.yaml`.

---

## 3. How each unit is verified

A _unit_ is one component, route, migration, policy, effect or handler. The loop for every unit is:

1. Write the code **and** its tests in the same step.
2. Run the checks that apply and keep the output (pasted or summarised in the phase report).
3. Only then move to the next unit.

The full suite runs again before a phase is declared complete (regression discipline).

| Check                       | Command                                    | Layer                                                                                                         |
| --------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Strict typecheck            | `pnpm typecheck`                           | every unit                                                                                                    |
| Lint (0 errors, 0 warnings) | `pnpm lint`                                | every unit                                                                                                    |
| Formatting                  | `pnpm format:check`                        | every unit                                                                                                    |
| Unit tests                  | `pnpm test` (Vitest)                       | utilities, validators, sky logic, reading time, slugs, markdown pipeline, obfuscation, rate limiting          |
| Database / RLS tests        | `pnpm test:db`                             | every table and bucket, as anon / authenticated non-admin / admin without MFA / admin with MFA / service role |
| Integration tests           | `pnpm test:integration`                    | API routes and server actions against a production build + local Supabase                                     |
| End-to-end + visual         | `pnpm test:e2e` (Playwright)               | user flows; screenshots at 360 / 768 / 1024 / 1440 / 1920, light + dark, reduced-motion on + off              |
| Accessibility               | `pnpm test:a11y` (axe-core via Playwright) | every page                                                                                                    |
| Security tests              | `pnpm test:security`                       | headers / CSP, auth bypass, upload abuse, markdown XSS, CSRF, rate limits                                     |
| Performance                 | `pnpm test:lighthouse` (Lighthouse CI)     | home, blog index, a post, credentials                                                                         |
| Dependency audit            | `pnpm audit`                               | CI                                                                                                            |
| Secret scan                 | `pnpm test:secrets`                        | client bundle + repo                                                                                          |

---

## 4. What this machine can and cannot prove

Being explicit up front so nobody is surprised by the final report.

**Proven here (with recorded output):** everything in the table above, running against a production
build of the site and a real local Supabase stack (Postgres, Auth, Storage, PostgREST) in Docker.

**Cannot be proven here — listed with verification steps in the final report:**

| Not verified here                                                             | Why                                                                                | How to verify                                               |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| Hosted Supabase project parity                                                | No project credentials exist                                                       | `docs/…/post-deploy-smoke-tests.md`, run once after linking |
| Vercel deployment behaviour (edge network, ISR revalidation across instances) | No Vercel access                                                                   | Smoke tests against the `*.vercel.app` URL                  |
| HSTS over real HTTPS, preload eligibility                                     | No domain yet; `*.vercel.app` already sends HSTS                                   | External scanners once deployed                             |
| External scanner results (Observatory, Security Headers, SSL Labs)            | Site not public yet                                                                | Reproducible commands in `SECURITY-TESTING.md`              |
| Real iOS Safari / Edge on physical devices                                    | Only local browser engines available                                               | Manual pass checklist                                       |
| Real email delivery                                                           | No transactional-email API key                                                     | One live send with the user's key                           |
| Giscus comments                                                               | Needs the user's GitHub repo with Discussions enabled and the giscus app installed | Steps in `README.md`                                        |
| Lighthouse on the deployed URL                                                | Local lab numbers are not Vercel numbers                                           | Re-run `lhci` against production                            |

---

## 5. Phases

A phase is **not** complete until every box in its checklist is `[x]` with evidence and a report
exists in `docs/reports/`. Work proceeds strictly in order.

---

### Phase 1 — Foundation

**Goal:** a repo where every later unit can be built, checked and reviewed consistently.

**Deliverables**

- Git repo (`.gitignore`, repo-local alias identity), `package.json` with `packageManager`, strict `tsconfig`.
- ESLint flat config, Prettier, Husky + lint-staged + commitlint (conventional commits).
- GitHub Actions CI: typecheck, lint, unit, e2e, axe, Lighthouse CI, audit, secret scan.
- `styles/tokens.css`: "Matcha & Sand" light tokens, "Matcha Night" dark tokens, all derived tokens,
  exposed to Tailwind through CSS variables. No colour is ever written in a component.
- `styles/motion.css`, `styles/prose.css` skeletons (durations, easings, z-index, radius, shadow).
- Type scale (fluid `clamp()`), spacing (4px base), 12-column layout helpers.
- Fonts self-hosted through `next/font/local` (Fraunces, DM Sans, JetBrains Mono, Caveat).
- Theme system: light / dark / system, persisted, applied before first paint with no flash.
- "Animations: on/off" toggle (state and persistence only; effects arrive in Phase 7).
- Layout shell: root layout, skip link, top bar, desktop sidebar nav, mobile slide-in menu, footer.
- One of each: button system (primary / secondary / ghost / link × S / M / L), card anatomy,
  chip / tag, section header (mono label + serif title + plain-English line), Lucide icons at 1.5px.
- `/design` gallery: every component in every state; dev only, `noindex`, 404 in production.
- Paper-grain overlay (static SVG noise, can be disabled).

**Checklist**

- [x] `pnpm typecheck` → 0 errors
- [x] `pnpm lint` → 0 errors, 0 warnings
- [x] `pnpm format:check` → clean
- [x] Contrast script computes every text/background pair the tokens allow; all meet WCAG AA
      (4.5:1 body, 3:1 large text and UI components); table written to `DESIGN.md`
- [x] Unit test: contrast table stays above thresholds; no token pair regresses silently
- [x] Unit test / lint guard: no hard-coded colour literals outside `tokens.css`
- [x] Fonts: Playwright network log shows zero requests to `fonts.googleapis.com` / `fonts.gstatic.com`
- [x] Theme: no flash (computed background of `<html>` on first frame matches the stored choice),
      persists across reload, three-state cycle, follows OS changes in "system" mode
- [x] Animations toggle persists; default equals the system `prefers-reduced-motion` preference
- [x] Responsive nav at 360 / 768 / 1024 / 1440 / 1920: sidebar on desktop, top bar + slide-in menu
      below; no horizontal scroll at any width down to 320
- [x] Keyboard: skip link is first; menu opens/closes, traps focus, closes on Escape, returns focus
- [x] axe: 0 violations on `/` shell and `/design`, light and dark
- [x] `/design` returns 404 in a production build and is disallowed in `robots.txt`
- [x] Husky hooks fire: one deliberately bad commit (rejected) and one good commit (accepted)
- [x] CI workflow files parse; jobs that need secrets are marked as such

**Report:** [Phase 1 verification](docs/reports/phase-01-foundation.md)

---

### Phase 2 — Static homepage

**Goal:** all 13 sections, readable and complete, with sample data and no motion.

**Deliverables** — sections in order, defined once in a config (ids, order, nav labels):

1. Executive Summary (pitch, stat chips, **Download Full Dossier**, **Establish Contact**)
2. Profile / Overview
3. Aliases & Attribution (avatar frame, handles, `Origin`)
4. Motivation (drives, seeking, collaborate note)
5. Capabilities (TTPs) — tactic columns, confidence bar + text label, evidence note, plain-language caption
6. Toolset — "malware profile" cards
7. Campaigns — "operations" with `Impact` tag
8. Credentials — CPTS featured card + Verify, certificate-wall preview
9. Intel Reports — latest 3 posts
10. Activity Timeline — first seen / last seen
11. Off-Duty Behavior — steam cup scene, known weaknesses, series named in text only
12. Communication Channels
13. Footer — sleeping cat, nav, `security.txt`, `/security`, last-updated, RSS, theme + animation toggles

Data in this phase comes from a typed in-code fixture shaped exactly like the database rows
(replaced by Supabase in Phase 4). Report flavour: `TLP:CLEAR`, `Status: Active`, `Confidence: High`,
`Last updated`.

**Checklist**

- [x] All 13 sections present in config order; nav, scroll-spy and ids cannot disagree (unit test)
- [x] Screenshot review at 360 / 768 / 1024 / 1440 / 1920 × light / dark
- [x] List states: 0, 1 and 100 items for every list and grid render sanely, no overflow
- [x] Keyboard-only pass of every interactive element
- [x] Logical heading order; landmarks; skip link works
- [x] axe: 0 violations, all widths, both themes
- [x] Content visible with JavaScript disabled
- [x] Recruiter path: CV, contact, CPTS verification and best project reachable in ≤ 2 clicks from the first screen
- [x] Every `SAMPLE` datum visibly marked as sample

**Report:** [Phase 2 verification](docs/reports/phase-02-static-homepage.md)

---

### Phase 3 — Database, RLS, seed

**Goal:** the schema is correct and the policies provably do what the spec says.

**Deliverables**

- `supabase/migrations/*`: tables, constraints, indexes, `updated_at` triggers, `audit_log` triggers,
  admin allowlist, rate-limit table and RPC, storage buckets.
- RLS on every table; write policies gated on the allowlisted admin **and** `aal2` (MFA done).
- `supabase/policies.sql` (generated from the migrations; drift-checked by a test).
- `supabase/seed.sql` / `scripts/seed.ts`: deterministic, clearly labelled `SAMPLE`.
- Typed client generated from the schema (`supabase gen types`), with a drift check in CI.

**Checklist**

- [x] Migrations apply from scratch on an empty database, in order, with no errors
- [x] Policy tests for **every** table and bucket, each as: anon, authenticated non-admin,
      admin without MFA (`aal1`), admin with MFA (`aal2`), service role
- [x] Anon reads only published / public rows; cannot write anything
- [x] Non-admin authenticated user: no reads of drafts, no writes
- [x] Admin without MFA: no writes (MFA is mandatory)
- [x] Constraints: invalid enums, negative confidence, bad URLs, oversized arrays rejected by the database
- [x] `updated_at` triggers fire; no dangling references (cascade / set-null rules tested)
- [x] Seed is deterministic (two runs → identical data) and idempotent
- [x] Generated types match the schema (regenerate → no diff)

**Report:** [Phase 3 verification](docs/reports/phase-03-database.md)

---

### Phase 4 — Public data wiring and secondary pages

**Goal:** real data from Supabase everywhere public; every secondary route done.

**Deliverables**

- Server-side data layer with typed queries and caching (ISR + on-demand revalidation).
- `/credentials`: CTF certificate wall, filter chips (year, platform, event, rank), search, sort,
  summary stats, accessible lightbox (focus trap, Escape, arrow keys, swipe, captions, alt text,
  deep-linkable by id), lazy images with blur placeholders, Verify buttons.
- `/tools`, `/tools/[slug]`: index; detail with demo media (reduced-motion safe), usage example with
  copy button, features, requirements, repo link, responsible-use note, changelog.
- `/campaigns/[slug]`: objective, approach, tools, outcome, lessons, related writeups.
- `/security`, `/cv`, `/.well-known/security.txt` (RFC 9116), `/sitemap.xml`, `/robots.txt`.
- `404`, `500`, `error.tsx`, `loading.tsx` in the same cozy style.
- Search index endpoint; RSS placeholder route (finished in Phase 6).

**Checklist**

- [x] Integration tests for each route handler: valid, invalid, oversized input
- [x] Filters, search and sort: unit + Playwright tests; combined filters; empty-result state
- [x] Lightbox: focus trap, Escape, arrows, swipe, captions, deep link, returns focus to the opener
- [x] Empty and large states (0 / 1 / 100 items) for every grid
- [x] `security.txt` validates against RFC 9116; expiry reminder noted in README
- [x] Sitemap / robots correct; admin and `/design` excluded
- [x] 404 and 500 pages designed, linked home, work for unknown routes
- [x] Stat chips and `Last updated` reflect database changes after revalidation
- [x] axe clean on every new route

**Report:** [Phase 4 verification](docs/reports/phase-04-public-pages.md)

---

### Phase 5 — Auth and admin

**Goal:** a usable admin panel that cannot be abused.

**Deliverables**

- Secret path from `ADMIN_PATH`; Supabase Auth; single allowlisted admin; mandatory TOTP MFA with
  enroll flow; session expiry; logout everywhere; login rate limit and lockout; generic errors;
  CSRF protection; server-side role check on every admin route and server action.
- Screens: dashboard, Posts (Markdown editor + live preview, drag/drop images, tags, cover,
  draft / publish / schedule, slug validation, autosave, unsaved-change warning), Certifications
  (upload, `professional` / `ctf`, drag-to-reorder, verify URL), CTF events, Tools, Campaigns,
  Skills, Timeline, Profile and links, CV (type + size validation, metadata stripped, versions),
  Audit log (read-only).
- Uploads: MIME whitelist **and** magic bytes, size limits, random filenames, EXIF stripped with
  `sharp`, PDF metadata blanked, SVG refused, no path traversal.
- Every mutation audited (who / what / when / before / after).
- Content export / backup (JSON + files).

**Checklist**

- [x] Unauthenticated → redirected to login on every admin route (enumerated by test)
- [x] Non-admin authenticated user → refused
- [x] Admin with `aal1` → forced into the MFA flow; cannot mutate via UI, direct server-action call or direct PostgREST call
- [x] TOTP enroll → challenge → verify works; wrong code rejected; replay rejected
- [x] Login rate limit and lockout: threshold, window, reset; generic error messages (no user enumeration)
- [x] CSRF: cross-origin mutation attempts rejected; missing/wrong `Origin` rejected
- [x] Session expiry enforced; "logout everywhere" invalidates other sessions
- [x] Upload abuse: wrong MIME, spoofed magic bytes, oversized, SVG with script, path traversal, EXIF present → all rejected or stripped (tested)
- [x] Every form: invalid input → inline error; loading; success; destructive action behind confirmation
- [x] Audit log has an entry for every mutation type with before/after
- [x] Backup export restores equivalent data (round-trip test)
- [x] e2e CRUD flows for every entity; full keyboard + screen-reader notes

**Report:** [Local auth and admin verification](docs/reports/phase-05-auth-admin.md)

---

### Phase 6 — Blog (Intel Reports)

**Goal:** an excellent reading experience, a safe rendering pipeline and a real migration path.

**Deliverables**

- Markdown pipeline: `react-markdown` + `remark-gfm` + sanitisation + heading ids + server-side Shiki.
- Post cards, tag pages, tag filter, search (Fuse.js), reading time, auto TOC with scroll-spy,
  reading progress bar, code blocks (language label, optional line numbers, copy button), callouts,
  image zoom, footnotes, heading anchors, previous / next, related posts, draft / published /
  scheduled, canonical URLs, per-post OG image, Giscus (theme-synced, lazy), RSS.
- `scripts/migrate-chirpy.ts`: front matter conversion, asset paths, Liquid / Chirpy syntax → components,
  preserved dates, 301 redirect map, dry-run, conversion report, tests on sample posts.
- Old-blog banner snippet + redirect instructions in README.

**Checklist**

- [x] Markdown pipeline unit tests: GFM, callouts, code, math, mermaid, footnotes, images
- [x] XSS suite: script tags, event handlers, `javascript:` URLs, data URIs, SVG, CSS injection, nested payloads → all neutralised
- [x] Migration: dry run on the real posts + a fixture set covering every Chirpy feature; report clean; dates preserved
- [x] Redirect map: every legacy URL → exactly one new URL; validated by test
- [x] RSS validates (XML well-formed, required elements, links absolute)
- [x] TOC scroll-spy, progress bar, copy buttons, image zoom work by keyboard and pointer
- [x] Search: finds by title, tag and text; empty query; no results state
- [x] Scheduled posts publish on schedule (tested with a time fixture)
- [x] axe clean on blog index, a post, tag page; long-code blocks scroll horizontally without breaking layout
- [x] Print stylesheet for posts

**Report:** [Local blog and migration verification](docs/reports/phase-06-blog.md)

---

### Phase 7 — Animation pass

**Goal:** the quiet, ambient motion described in spec §4, perfect in every mode.

**Deliverables** (each its own unit with its own tests)

- Page-load title card (once per session, skipped under reduced motion, never blocks interaction).
- Painted-sky band with time-of-day logic (pure, unit-tested, explicit hour ranges, `?sky=` override).
- Komorebi light rays. Drifting petals / dust motes (canvas, object pool, < 20). Idle avatar breathing.
- Scroll reveals (blur-to-sharp, staggered, once). Soft hover lift. Hand-drawn animated underline.
- Cursor light (desktop fine pointer only). Sparkle on exactly two buttons.
- Steam cup. Sleeping cat with breathing loop + "zzz".
- Dark-theme-only fireflies and rain-on-window.
- Animations toggle wired to everything; pause on hidden tab and off-screen; mobile reduction;
  dev frame-time log with auto-degrade.

**Checklist** (for **every** effect)

- [x] On / off / reduced-motion / hidden-tab pause + resume / off-screen pause / mobile reduction / light + dark
- [x] Frame-timing check: no long tasks or dropped frames beyond budget (trace or recorded timings)
- [x] No layout shift attributable to motion; no content hidden by a failed animation
- [x] Title card: once per session, skipped under reduced motion, does not delay LCP
- [x] Sky logic unit tests at every boundary hour; dev override works for all four states
- [x] Reduced motion and toggle states confirmed in Playwright at all widths

**Report:** [Local motion verification](docs/reports/phase-07-animation.md)

---

### Phase 8 — Hardening and QA

- [ ] CSP with nonces (no `unsafe-inline` for scripts; Giscus allow-listed only as needed), HSTS
      (preload-ready), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
      `frame-ancestors` / `X-Frame-Options`, COOP/CORP — verified by automated header tests
- [ ] `SECURITY-TESTING.md` written **and executed**: auth bypass, IDOR, RLS bypass, XSS in markdown,
      upload abuse, CSRF, headers, rate-limit bypass — results recorded
- [ ] `/security` page audited line by line against the implementation (nothing aspirational)
- [ ] Lighthouse budgets met on home, blog index, a post, credentials (local lab; flagged for re-run on Vercel)
- [ ] Cross-browser: Chromium, Firefox, WebKit; graceful fallbacks (`backdrop-filter`, `:has`, view transitions)
- [ ] Print styles for posts and credentials
- [ ] Final consistency audit against `/design`; copy proofread; broken-link check
- [ ] Client bundle contains no secrets; `pnpm audit` clean; lockfile committed; Dependabot configured
- [ ] Privacy scan: no real name in source, metadata, OG images, alt text or file names

**Report:** `docs/reports/phase-08-hardening-qa.md`

---

### Phase 9 — Launch kit

- [ ] `README.md`: setup, env vars, Supabase steps, Vercel deploy, key rotation, custom domain, running every test
- [ ] `DESIGN.md`, `CONTENT-GUIDE.md`, `SECURITY-TESTING.md` complete
- [ ] Post-deploy smoke tests (run against the live URL)
- [ ] Redirect and Search Console steps; announcement checklist
- [ ] `security.txt` expiry reminder
- [ ] **Final report:** what was built, what was verified and how, what could not be verified, recommended next steps

**Report:** `docs/reports/phase-09-launch.md`

---

## 6. Known constraints carried across phases

- **No real data.** Everything public is `SAMPLE` until the user supplies content (see `CONTENT-GUIDE.md`).
- **No real-name leakage.** A privacy scan runs in CI; the CV is never committed to the repo.
- **Local-stack verification only** for Supabase. Differences between local and hosted are listed in the README.
- **Sample CV.** Generated and watermarked `SAMPLE`; replaced from the admin panel.

---

## 7. Status log

| Date       | Phase                               | State       | Notes                                                                  |
| ---------- | ----------------------------------- | ----------- | ---------------------------------------------------------------------- |
| 2026-12-05 | Planning                            | complete    | Environment probed; `PLAN.md` and `DECISIONS.md` written               |
| 2026-12-05 | 1 — Foundation                      | in progress |                                                                        |
| 2026-12-09 | 1 — Foundation                      | complete    | [Local verification report](docs/reports/phase-01-foundation.md)       |
| 2026-12-10 | 2 — Static homepage                 | complete    | [Static sample verification](docs/reports/phase-02-static-homepage.md) |
| 2026-12-10 | 3 — Database, RLS, seed             | complete    | [Local database verification](docs/reports/phase-03-database.md)       |
| 2026-12-10 | 4 — Public data and secondary pages | complete    | [Public site verification](docs/reports/phase-04-public-pages.md)      |
| 2026-12-10 | 5 — Auth and admin                  | complete    | [Local admin verification](docs/reports/phase-05-auth-admin.md)        |
| 2026-12-10 | 6 — Blog and Chirpy migration       | complete    | [Local blog verification](docs/reports/phase-06-blog.md)               |
| 2026-12-10 | 7 — Animation pass                  | complete    | [Local motion verification](docs/reports/phase-07-animation.md)        |
