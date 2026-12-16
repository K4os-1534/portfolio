# Decisions log

Every judgment call made while building this site, newest questions last, never deleted.
A decision is only "decided" once its verification exists in a phase report.

**Format:** context → decision → alternatives rejected → consequences / when to revisit.
**Status:** `decided` (verified) · `planned` (intent recorded; verified in its phase) · `superseded by D-xxx`.

---

## Framework and tooling

### D-001 — Pin TypeScript 6.0.3, not `latest` 7.0.2 · `decided`

- **Context:** `npm view typescript dist-tags` on 2026-12-05 shows `latest: 7.0.2`. But the typed-lint
  ecosystem has not caught up: `typescript-eslint@8.74.0` and `eslint-config-next@16.5.0` both declare
  the peer range `typescript >=4.8.4 <6.1.0`. Next 16.5 itself only requires TS ≥ 5.1.
- **Decision:** use `typescript@6.0.3` (newest line inside the supported range).
- **Rejected:** TS 7.0.2 — would put the project outside the declared support window of both the linter
  and Next's own ESLint config, meaning either peer warnings or a disabled typed lint.
- **Revisit when:** `typescript-eslint` publishes a release peer-depending on `>=7`. Then bump and
  re-run the whole suite.

### D-002 — Lint stack: ESLint 10 flat config + `eslint-config-next` 16.5 · `planned`

- **Context:** `next lint` is removed in Next 16 and `next build` no longer lints. ESLint 10 is flat-config only.
- **Decision:** `eslint.config.mjs` built from `eslint-config-next/core-web-vitals` and
  `eslint-config-next/typescript` (the official 16.5 template shape), plus `typescript-eslint`'s
  `no-unused-vars` with an `_`-prefix allowance. Target: 0 errors **and** 0 warnings.
- **Rejected:** Biome (offered by the v16 installer) — the spec names ESLint + Prettier.

### D-003 — pnpm installed per-user; version pinned with `packageManager` · `decided`

- **Context:** pnpm was not installed. Node is managed by nvm under the home directory.
- **Decision:** `npm i -g pnpm@12.26.0` into the nvm Node 24 bin directory (no sudo, not system-wide),
  and `"packageManager": "pnpm@12.26.0"` in `package.json` so the version is part of the repo.
- **Rejected:** corepack shims (extra global state); `npx pnpm` per call (slow, unpinned).

### D-003a — No dependency may run code at install time · `decided`

- **Context:** pnpm 11+ blocks build scripts until reviewed (`allowBuilds`). Its installer pre-fills
  `sharp: false` and `unrs-resolver: false`; the install then stopped on `esbuild`.
- **Decision:** every entry is `false` (`sharp`, `unrs-resolver`, `esbuild`). All three ship their native
  binary as an optional platform package, so the script only verifies or shortcuts it. Nothing from
  `node_modules` executes during `pnpm install`.
- **Verified:** clean install with `✓ 1 project script ran: . prepare` (our own hook installer only).

### D-003b — Packages must be 48 hours old before they can be installed · `decided`

- **Context:** pnpm 12 has a release-age gate. Left at its default it silently **edited
  `pnpm-workspace.yaml`** to exempt `lucide-react@1.88.0`, which had been published 7 hours earlier.
- **Decision:** `minimumReleaseAge: 2880` (48 h) with `minimumReleaseAgeStrict: true`: a too-new package
  fails the install instead of being exempted behind the owner's back. A 48-hour window catches same-day
  and next-day bad releases, which is when most are pulled, while still admitting the current stable
  Next.js. Lockfile is committed; Renovate will be configured with the same age.
- **Rejected:** 72 hours (blocked `next@16.5.0` itself, published 2.5 days before this build); the
  default (non-strict, self-modifying config).
- **Verified:** with 72 h the install was refused listing 9 packages; the stale lockfile was then rebuilt
  from a fresh resolution and the 8 affected transitive packages resolved to their previous versions.

### D-002a — One upstream peer warning is accepted, not suppressed · `decided`

- **Context:** `pnpm peers check` reports `eslint` 10.16.0 as outside the declared range of
  `eslint-plugin-react`, `eslint-plugin-jsx-a11y` and `eslint-plugin-import`, which `eslint-config-next`
  bundles. All three are at their latest versions and none declares ESLint 10 yet, while the Next.js docs
  state `eslint-config-next` supports ESLint 10.
- **Decision:** stay on ESLint 10 (the supported line) and leave the warning visible. No `overrides`.
- **Revisit when:** those plugins publish `^10` peer ranges.

### D-004 — Tailwind v4 `@theme` is "the Tailwind config" · `planned`

- **Context:** The spec says tokens live in `styles/tokens.css` and are "exposed through the Tailwind config".
  Tailwind 4.3 is CSS-first: there is no required `tailwind.config.ts`.
- **Decision:** tokens are plain CSS variables in `styles/tokens.css`; an `@theme inline` block maps them to
  Tailwind namespaces (`--color-*`, `--radius-*`, `--shadow-*`, `--ease-*`, `--font-*`) so utilities like
  `bg-sage` and `text-muted` resolve to the runtime variables that flip with the theme.
- **Rejected:** a `tailwind.config.ts` via `@config` — supported but legacy in v4 and a second place for tokens to drift.

### D-005 — Fonts: `next/font/local` with vendored WOFF2 from Fontsource · `planned`

- **Context:** Spec: self-hosted via `next/font`, no Google Fonts requests. `next/font/google` downloads at
  build time (no browser requests), but that still needs Google reachable at build time and makes builds
  non-deterministic.
- **Decision:** commit the WOFF2 files (Fraunces, DM Sans, JetBrains Mono, Caveat — all SIL Open Font
  License) under `styles/fonts/`, load each once with `next/font/local`, keep the licence files beside them.
- **Rejected:** `next/font/google` (build-time network dependency); a CDN link (violates CSP and the spec).
- **Note:** `ImageResponse` (OG images) accepts only `ttf`/`otf`/`woff`, so the OG generator needs TTF
  copies — handled in Phase 6.

### D-006 — Git identity is the alias, repo-local · `decided`

- **Context:** The machine's global Git author identity is not the alias. Spec: no real name anywhere,
  including commit author configuration.
- **Decision:** set `user.name=K4os` and `user.email=301067219+K4os-1534@users.noreply.github.com`
  **in this repo only**. The address is GitHub's privacy-safe noreply form for the account named in the
  spec (numeric ID read from its public profile page), so commits will attribute correctly if pushed.
  The global config is untouched. README explains how to change it before the first push.

### D-007 — Commits are local, conventional, at verified units · `decided`

- **Context:** Spec requires Husky + lint-staged + conventional commits, and "all tests pass in CI from a clean clone".
- **Decision:** `git init` in the project folder and a commit after each verified unit, conventional-commit
  format enforced by commitlint. **Nothing is pushed and no remote is created** — that is the owner's call.
- **Consequence:** the prompt file stays at the repo root, untouched.

---

## Rendering, caching and security headers

### D-008 — Every page is dynamically rendered; data is cached instead · `planned`

- **Context:** Spec requires a strict **nonce** CSP with no `unsafe-inline` for scripts, and also
  Lighthouse mobile ≥ 95 with LCP < 2.0 s. The official Next 16.5 CSP guide states that nonces require
  dynamic rendering ("all pages must be dynamically rendered") and that prerendering is incompatible with
  nonce-based CSP. This is not a limitation to engineer around: a nonce in a cached page is readable by
  anyone who fetches that page, which defeats the nonce.
- **Decision:** generate a nonce per request in `proxy.ts`, read it in the root layout, and let every page
  render at request time. Spend the performance effort on the data layer instead: database reads go through
  cached functions (`'use cache'` + `cacheLife` + tags) invalidated the moment the admin edits something.
- **Rejected:** static pages with `'unsafe-inline'` (spec forbids); hash-based CSP on prerendered HTML
  (hashes change whenever content is revalidated → hydration breaks); nonce only on admin pages (the public
  pages are where people actually get attacked through content, e.g. blog markdown).
- **Consequence / risk, stated plainly:** time-to-first-byte now depends on the hosting function. Locally
  this will look fast; Vercel numbers are the real test and cannot be measured here. If the deployed
  Lighthouse score misses the budget, the documented lever is data-cache tuning, not weakening the CSP.
- **Source:** https://nextjs.org/docs/app/guides/content-security-policy

### D-009 — Cache Components stays on · `planned`

- **Context:** `create-next-app@16.5` writes `cacheComponents: true`; with it on, `export const dynamic`,
  `revalidate` and `fetchCache` are unsupported.
- **Decision:** keep the framework default and use its model (`'use cache'`, `cacheLife`, `cacheTag`,
  `updateTag`/`revalidateTag`) for all data caching.
- **Rejected:** turning it off to use classic segment config — that path still works but is no longer the
  default and gets less attention upstream.

### D-010 — Header placement · `planned`

- Static headers that never vary (HSTS with preload, `X-Content-Type-Options`, `Referrer-Policy`,
  `Permissions-Policy`, `X-Frame-Options`, COOP/CORP) in `next.config` `headers()`, which the docs note
  are applied before the filesystem — so they cover `public/` files and `404` responses too.
- The per-request `Content-Security-Policy` in `proxy.ts`, which replaces the deprecated `middleware.ts`
  in Next 16 and runs on the Node.js runtime.
- `frame-ancestors 'none'` lives in the CSP; `X-Frame-Options: DENY` is kept for old user agents.

### D-011 — Giscus and CSP · `planned`

- **Context:** Giscus is the only third-party script allowed.
- **Decision:** allow `https://giscus.app` in `script-src`, `frame-src` and `connect-src` only. The loader
  script is injected by our own nonce-bearing code after the comments section approaches the viewport, so
  no `unsafe-inline` or wildcard is needed. No other third-party origin is allow-listed.
- **Consequence:** verified in Phase 6/8 with a browser test that the widget actually loads under the policy.

---

## Content, data and privacy

### D-012 — Sample data lives in a typed fixture first, the database later · `planned`

- **Context:** Phase 2 needs 13 sections before Phase 3 creates the schema.
- **Decision:** Phase 2 uses `lib/content/sample-data.ts`, typed against the same shapes the database rows
  will have. Phase 3's migrations must satisfy those types; Phase 4 swaps the source for Supabase through a
  thin mapping layer, with a test that the mapper's output still satisfies the same type. Every value is
  marked `SAMPLE`.

### D-013 — The CV is never committed to the repository · `decided`

- **Context:** The spec's folder tree lists `public/cv.pdf`, but also says real information exists only in
  the downloadable CV. A PDF with a real name inside a Git repo leaks the moment the repo is pushed.
- **Decision:** the CV is uploaded through the admin panel into a private Storage bucket, versioned, and
  streamed by the `/cv` route with a friendly filename. `public/cv.pdf` is ignored by Git as a safety net.
  For local development a generated, visibly watermarked `SAMPLE` PDF stands in.
- **Consequence:** one deliberate deviation from the folder tree, made for the privacy rule.

### D-014 — Email protection: contact form first, obfuscated mailto second · `planned`

- **Context:** Spec forbids the address in plain text in HTML or page source, but wants a mailto that still
  works. The owner has not yet supplied the address or a preference.
- **Decision:** build both. (1) A contact form — honeypot, time-trap, rate limit, zod on the server — delivered
  through a transactional-email provider behind a small transport interface (Resend chosen; no account needed
  until launch). Without an API key the transport is a clearly labelled development-only sink that **refuses
  to run in production**. (2) A mailto assembled in the browser from encoded fragments stored in the
  `links` row; `<noscript>` shows the contact form link instead.
- **Honest limit:** client-side assembly defeats naive scrapers, not determined ones. The form is the
  robust channel; this is stated on `/security` rather than implied otherwise.

### D-015 — Rate limiting uses Supabase/Postgres, not Upstash · `planned`

- **Context:** Spec: "Upstash or Supabase-based; log choice".
- **Decision:** a `rate_limits` table plus a `SECURITY DEFINER` RPC that increments atomically and answers
  yes/no. Keys are HMACs of (bucket, client identity) so no raw IPs are stored.
- **Rejected:** Upstash — another account, another secret, another failure mode for a site this size.
- **Consequence:** relies on Vercel's forwarded-for header, which Vercel overwrites and clients cannot spoof;
  local development has no such header and falls into a single shared bucket (documented).

### D-016 — Admin authorisation model · `planned`

- **Context:** Spec: secret path, single allowlisted admin account, mandatory TOTP MFA, "obscurity is not
  the control".
- **Decision:** the path is `ADMIN_PATH` (a dynamic segment checked against the env var; anything else is a
  404). Real protection is three independent layers, all of which must pass:
  1. Supabase Auth with sign-ups **disabled**; the account is created by the owner in the dashboard.
  2. An `admin_allowlist` table (one user id). A `SECURITY DEFINER` function `is_admin()` returns true only
     for that id **and** only when the JWT's `aal` claim is `aal2` (MFA completed this session).
  3. Every write policy on every table requires `(select public.is_admin())`. Server code re-checks the same
     conditions on every admin page and inside every server action — a page-level check does not extend to
     server actions.
- **Consequence:** even a bug in one server action cannot let a non-admin write: RLS still refuses.

### D-017 — The audit log is written by database triggers · `planned`

- **Context:** "All admin mutations write to `audit_log`".
- **Decision:** `AFTER INSERT / UPDATE / DELETE` triggers on every content table write the entry
  (actor from the JWT, table, key, before, after — large text columns summarised). No API path can skip it,
  including a direct PostgREST call. Clients have `SELECT` only; rows are inserted by the trigger.
- **Rejected:** application-level audit calls — one forgotten code path means a silent gap.

### D-018 — Uploads pass through the server, never straight to Storage · `planned`

- **Context:** Spec requires magic-byte checks, EXIF stripping with `sharp`, PDF metadata blanking.
- **Decision:** the browser posts to a server action; bytes are validated and re-encoded there, then written
  with the user's session (so RLS applies) under a random generated filename. SVG is refused outright.
- **Rejected:** presigned/direct browser uploads — the server would never see the bytes to sanitise.

### D-019 — Junction tables instead of loose id arrays · `planned`

- **Context:** Spec lists `campaigns.tools[]`, `links[]` and "no dangling references".
- **Decision:** `campaign_tools` and `campaign_posts` with foreign keys and cascades. `links` stays a
  validated `jsonb` array (external URLs cannot be referentially checked).
- **Rejected:** text arrays of slugs — nothing stops them pointing at deleted rows.

### D-020 — `supabase/policies.sql` is generated, with a drift test · `planned`

- **Context:** Spec asks for migrations _and_ `policies.sql`, which is two places to edit.
- **Decision:** migrations are the source of truth. `pnpm db:export-policies` concatenates every
  policy statement into `supabase/policies.sql`; a test fails if the file is stale.

### D-021 — Verification target is a local Supabase stack · `decided`

- **Context:** No Supabase project exists on this machine; Docker is available and registries are reachable.
- **Decision:** `supabase start` locally. Database and RLS tests run against real Postgres; auth, TOTP,
  storage and PostgREST tests run against the real services with real JWTs. Anything that differs on the
  hosted platform is listed as unverified with steps to check it.

---

## Supabase implementation

### D-033 — Public content and storage visibility · `decided`

Content and relationship tables allow writes only from the MFA-verified allowlisted session and
the service role. The application requires an explicit public flag before a row can be read
anonymously. Due scheduled posts become visible through the read policy when their publication
time arrives. Campaign links use a validated HTTPS array. Two foreign-key junction tables link to
tools and posts. The private schema holds the allowlist and rate counters. The audit log records
identifiers and changed field names with access limited to administrators at AAL2 and the service
role.

Storage separates published media, draft media and CV versions into three buckets. The public
bucket is for objects ready to publish. The two other buckets use private downloads. The sample
seed comes from the Phase 2 fixture, uses stable identifiers and preserves existing records when
replayed. Seed audit timestamps describe when a fresh database was actually seeded.

### D-034 — Cache anonymous public data behind one publication tag · `decided`

The server queries Supabase with the publishable key. Next caches the typed result while the
document uses per-request CSP. A bearer-protected endpoint expires the tag after publication
changes. Standalone preview mode uses the existing labeled fixtures when explicitly enabled.
The live integration suite verifies revalidation through the same public origin.

Public certificate and tool media use a same-origin route constrained to the public bucket.
The CV route reads a single configured private object using server credentials. Its SHA-256
digest must match the owner-approved version. The bundled sample PDF remains the default
while the owner’s reviewed PDF is pending. The certificate migration allows existing image rows to
survive the rollout. New and updated image records require descriptive alternate text.

### D-035 — Verify active Auth sessions at the admin boundaries · `decided`

Admin pages and mutations verify the allowlist in Supabase. Content and Storage writes require
AAL2 and an active Auth session row. The server encrypts the session cookie and limits it to
the access-token expiry or one hour. Supabase global sign-out removes the Auth session rows.
Mutations require the configured same origin. Login attempts use keyed identifier and global
limits without storing the submitted email or client address. Proxy verifies the configured
entry path before authorizing an internal rewrite. This preserves the public 404 for missing files.

### D-036 — Publish approved CV versions and export portable content · `decided`

PDF uploads are rebuilt from their pages with document metadata and annotations removed.
The public route serves the explicitly selected private version after a SHA-256 check.
Portfolio backups package row data and Storage files in a ZIP. The in-memory export accepts up
to 1,000 files and 64 MiB of Storage data. A service-only restore writes to empty content tables
in one transaction. Auth configuration and audit history are retained separately.

## Blog and rendering

### D-022 — `react-markdown`, never MDX, never `rehype-raw` · `planned`

- **Context:** Posts are database rows writable by whoever holds the admin session. MDX executes code.
- **Decision:** `react-markdown` + `remark-gfm`; raw HTML in content is not rendered at all. Pipeline order:
  parse → GFM → **sanitize** → heading ids → syntax highlighting → render. Highlighting and math run after
  sanitization because their output is generated by us, not by the author.
- **Rejected:** MDX (a database write becomes code execution); `rehype-raw` (reintroduces HTML injection).

### D-023 — Shiki runs on the server only · `planned`

- **Context:** Spec says "build-time code highlighting"; posts live in a database, so the honest equivalent
  is highlight-at-render on the server, where the rendered page is cached.
- **Decision:** Shiki (`@shikijs/core`, languages and themes loaded on demand) in the render pipeline; the
  browser receives finished markup and zero highlighting JavaScript. Two custom themes are derived from the
  site tokens so code blocks match "Matcha & Sand" and "Matcha Night" instead of shipping a foreign palette.

### D-024 — Search: Fuse.js on the client · `planned`

- **Context:** Spec offers Fuse.js / Pagefind / Postgres full-text search.
- **Decision:** Fuse.js with a small index (title, tags, excerpt, headings) fetched lazily on first search.
- **Rejected:** Pagefind (indexes static HTML on disk; our pages are not static files); Postgres FTS (needs an
  anon-callable search RPC, a network round trip per keystroke, and has no typo tolerance without extra extensions).
- **Revisit when:** more than roughly 300 posts, or full-text search is requested.

### D-025 — Chirpy syntax maps to components, not raw HTML · `planned`

- **Decision:** the migration converts `{: .prompt-tip }` lines and prompt blocks into callout blockquotes,
  `mermaid` fences into a lazy diagram component, and math into `remark-math`. Anything it cannot convert is
  reported, never silently dropped.

---

## Motion

### D-026 — `framer-motion` 15 is the motion library · `decided`

- **Context:** Spec names Framer Motion. The `framer-motion` package on npm is at 15.0.1, is not marked
  deprecated, and supports React 19.
- **Decision:** use `framer-motion` as specified. (The same code is published as `motion`; switching later is an import rename.)

### D-027 — Time-of-day sky ranges · `planned`

- **Decision:** morning 05:00–10:59, golden hour 11:00–16:59, dusk 17:00–19:59, night 20:00–04:59, by the
  visitor's local clock. Implemented as a pure function with explicit boundary tests; `?sky=` overrides for
  development. The spec names four phases, so "golden hour" covers the warm afternoon light rather than only
  the minutes before sunset.
- **Revisit when:** the owner wants a fifth, midday phase.

---

## Repository layout

### D-028 — Folder layout follows spec §12 exactly, with two additions · `planned`

- `docs/reports/` holds the per-phase verification reports (required by the spec's gate rule, not in its tree).
- `styles/fonts/` holds the vendored font files (see D-005).
- `public/cv.pdf` is intentionally absent (see D-013).

### D-029 — `/design` exists only in development · `planned`

- **Decision:** the route calls `notFound()` unless `NODE_ENV` is `development`; it is also excluded from the
  sitemap and disallowed in `robots.txt`. The production build is tested to return 404 for it.

---

### D-030 — Capture the WebKit viewport from the compositor · `decided`

Playwright 1.65 inserts an inline stylesheet during every WebKit screenshot to synchronize
animations. Production CSP rejects it. The responsive tests now save the first screencast frame
after the fonts load. Each browser writes to its own screenshot directory. Chromium and Firefox
also retain full-page captures.

### D-031 — Load local fonts when the document uses them · `decided`

The shared layout previously preloaded both body and heading fonts on every route. WebKit
sometimes warned about unused preloads during the 404 accessibility check. All four families
now load through the self-hosted stylesheet. Browser checks verify the faces used by the homepage.

### D-032 — Serve evidence alongside the static dossier · `decided`

Phase 2 serves a one-page, alias-only sample PDF at `/cv`. Each sample tool, campaign and report
has a readable page. An absent repository URL or certificate image gets an explicit publication
status. The GitHub account, existing public blog and its Atom feed are linked from the supplied
blog repository. New public handles and an individual credential URL require owner-supplied values.
While the individual URL is pending, the credentials section offers the official HTB verifier.

The navigation observes the twelve report sections in the shared configuration. The thirteenth
entry is the footer landmark. Ambient movement of the hillside, cup and cat belongs to Phase 7.

## Facts relied on from official docs (read 2026-12-05)

Kept here so later phases do not have to re-derive them. All from nextjs.org, doc version 16.5.0.

| Fact                                                                                                           | Source                                                                                           |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `middleware` is deprecated and renamed `proxy`; runs on the Node.js runtime; `edge` not supported in `proxy`   | `/docs/app/api-reference/file-conventions/proxy`, `/docs/app/guides/upgrading/version-16`        |
| Official CSP nonce example, and the dynamic-rendering requirement                                              | `/docs/app/guides/content-security-policy`                                                       |
| `params` / `searchParams` are Promises; sync access removed in 16                                              | `/docs/app/api-reference/file-conventions/page`                                                  |
| `next lint` removed; recommended flat config                                                                   | `/docs/app/api-reference/config/eslint`                                                          |
| Server-action body limit key is `experimental.serverActions.bodySizeLimit`; re-verify auth inside every action | `/docs/app/api-reference/config/next-config-js/serverActions`, `/docs/app/guides/server-actions` |
| `error.tsx` receives `retry` (stable since 16.3)                                                               | `/docs/app/api-reference/file-conventions/error`                                                 |
| Cache Components stable and default-on for new apps; `dynamic`/`revalidate`/`fetchCache` unsupported with it   | `/docs/app/api-reference/config/next-config-js/cacheComponents`                                  |
| `next/image` default format is WebP only; AVIF must be enabled; `qualities` defaults to `[75]`                 | `/docs/app/api-reference/components/image`                                                       |
| Turbopack is the default bundler for dev and build                                                             | `/docs/app/guides/upgrading/version-16`                                                          |
| `headers()` in `next.config` run before the filesystem, so they cover `public/` files                          | `/docs/app/api-reference/config/next-config-js/headers`                                          |
| `ImageResponse` supports only `ttf`/`otf`/`woff`                                                               | `/docs/app/api-reference/functions/image-response`                                               |

### D-037 — Publish reports at the database boundary · `decided`

Blog, tag, feed, sitemap and preview routes use the public Supabase client. RLS
checks `published_at` at query time. The blog source bypasses the portfolio
summary cache, so an eligible scheduled report can open on the next request.
The imported calendar date is stored separately from the UTC publication time.
Pinning changes archive ordering while adjacent articles follow publication time.

### D-038 — Render report markup without raw HTML · `decided`

GFM, callouts, MathML and simple Mermaid flowcharts use React output. Shiki's
server-side tokens mix with the existing theme foreground to retain contrast.
Markdown images use local raster paths. Theme-synced Giscus frames are allowed
only on report paths when a repository is configured. Both Markdown adapters
use the same patched KaTeX release through targeted package overrides.

### D-039 — Stage Chirpy drafts and match redirects exactly · `decided`

The migration produces private drafts, local WebP assets and one 301 destination
per source. A dry run reports unsupported syntax, missing assets and empty
descriptions. Exact legacy redirects activate when a matching report is public.
The old static site keeps its banner until its replacement is ready.

### D-040 — Pause ambient work at the scene boundary · `decided`

Public scenes share the stored animation setting and document visibility.
Intersection observers pause each scene when it leaves the viewport. The
single pooled canvas caps work by viewport and pointer type, and lowers paint
cadence and particle count after sustained slow frames. Content is present on
the server and remains readable throughout optional one-shot reveals.

### D-041 — Separate painted sky, colour theme and first paint · `decided`

The sky chooses its palette from the viewer's local hour. Development overrides
exercise the four palettes. The selected theme controls dark-only rain and
fireflies. The SVG title card starts after the initial render, uses session
storage to play once, and reserves no space in the document.

## Redesign v2

### D-042 — Preserve the Phase 7 checkpoint and local data · `decided`

Use the requested `redesign-v2` branch and `pre-redesign` tag at `7a116fd`. Keep the
repeatable-read JSON snapshot in an ignored, private archive. Test backup restoration in
a separate local project with an empty target. The snapshot and restore evidence appear
in the [R0 report](docs/reports/redesign-r0-baseline.md).

### D-043 — Preserve the avatar as supplied · `decided`

The owner provided a 2048 × 2048 PNG. Keep the original bytes at
`public/brand/k4os-avatar-source.png` and use that path in R1. The brief's reference uses
a JPEG extension. Keeping the uploaded format retains the actual format and exact pixel
data for the trace. The checksum and metadata check appear in the R0 report.

### D-044 — Keep known external blog configuration and require per-card URLs · `decided`

The existing project names `k4os-1534.github.io` as the Jekyll blog. Use that as the initial
allowed host and require a valid HTTPS article URL per card. Check exact URLs before
seeding. The local snapshot has no posts with a legacy URL. The optional conversion tool
will report skipped entries and relationship losses before applying changes.

### D-045 — Preserve compatible work links and migrate writeup relationships · `decided`

Use `/work` as the new landing page and permanently redirect previous tool and campaign
URLs while preserving slugs. Keep the `campaigns` data for projects. Move accepted
`campaign_posts` and CTF writeup references to card-backed relationships before retiring
the old foreign keys. Rehearse restoration from the archive before dropping either table.

### D-046 — Set the primary actions for navigation and Home · `decided`

Use Contact as the primary navigation action and Download CV as the ghost button. Use
See my work as the room's sole Ember button so it reads as a single composition. Review
these choices alongside keyboard order and the two-click recruiter paths during R4.

### D-047 — Keep Contact on the existing protected data path · `decided`

Use the v1 email-fragment option. The letter panel requests only public, non-sample
contact details on open and assembles a mailto link after the visitor asks to see
the address. The known GitHub profile is the fallback. Use the published profile
links with supported service domains for the other handles.

### D-048 — Preserve the avatar's sampled marker colors · `decided`

The reference's black ink, red pupils, blush, white fill and gray stripes are independent
of the site's theme. Trace the source contours and keep the seven layers in one SVG component.
The trace uses flat samples from the original brush colors. Close the white interior where
the boundary joins the original white background. Keep the source PNG for future comparisons.
Use a warm backdrop value on the dark gallery preview so the unchanged marker outline reads.

### D-049 — Keep the core Ember palette and tune its interaction partners · `decided`

The test suite requires an additional 0.25 contrast margin. Use a darker text token on
the light Ember wash and a deeper warm text color on the dark primary fill. Apply Ember wash
to interactive highlights. Use surface and border tokens for static and loading placeholders.

### D-050 — Keep trace recording out of the frame probe · `decided`

Playwright's retained trace captured screenshots while the performance test sampled
animation frames. The same Chromium build and assertions passed twice when the recorder was
off. Disable it for the frame probe and keep the recorded frame data and failure screenshots.
Other suites retain their trace configuration. The measured frame and layout thresholds
are unchanged.

### D-051 — Deliver replaceable room layers with a static first paint · `decided`

Author art in SVG components with palette tokens and render a wide and portrait
pair of SVG layers for each theme. Let the avatar, heading and actions paint
before requesting those layers, and keep a no-script rendering of the same art.
The scene uses fixed golden-hour composition in both themes. Keep See my work
as the primary Home action. The first motion pass can reuse the existing prop
groups and depth planes.

### D-052 — Use one paused clock for the room and keep the dark scene quiet · `decided`

Drive the petals, sakura branch and steam from a single gust clock. Stop that
clock when its scene leaves the viewport, the tab is hidden or the visitor
switches animations off. Keep the night palette's light shafts, dust and petals
as the only atmospheric effects. The dark review showed that this amount of
motion leaves the avatar, stats and actions distinct.

Use separate layers for the drifting dust, changing light and rising steam. The
first desktop probe showed slow frames while these effects were animated inside
the room SVG. The revised layers keep their artwork in the same positions and
animate independently.

### D-053 — Use the public card for previews and preserve sortable drafts · `decided`

The Writeups editor renders the same card as the public catalog. A private image
uses its selected illustration in the preview until an approved public copy is
available. Drafts autosave and publication requires an explicit save.

Both reorder controls submit the complete ordered list and its row versions.
Reject stale lists and ask the administrator to reload. The dashboard unpublishes
sample content in a single database transaction so the editors retain the sample
records, related records and media for later review.

### D-054 — Paint the static room with the initial document · `decided`

Render the two room compositions as decorative SVGs with the original theme
tokens and viewport breakpoint. The earlier artwork request waited for
hydration, entered the critical rendering path and became the mobile LCP.
The standalone SVG exports still support the gallery and illustration handoff.
The animation runtime keeps its existing reduced-motion and visibility checks.

Lighthouse CI covers Home, Work, Credentials, Writeups and About. Tool and project
details with sample content keep their existing noindex treatment and are
covered by the browser suite.

### D-055 — Keep the release rehearsal local and stage the production build · `decided`

The launch kit uses a staged production build so the tested Vercel deployment
can be promoted with its intended environment. Public smoke tests accept a
canonical override for a staged host. The owner-CV check prevents a labeled
sample from satisfying the production handoff. Rollback verification used a
disposable database restored from test content.
