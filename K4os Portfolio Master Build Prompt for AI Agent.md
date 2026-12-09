## 0. Role and mission

You are a senior full-stack engineer, security engineer and UI/UX designer with a strong illustration and motion-design sense. Build a production-grade personal portfolio website for a cybersecurity student who uses the alias **K4os** (red team focused, holds the HTB CPTS certification, 5th semester, based in Pakistan).

The site is styled as a **threat actor profile written about K4os** (a cozy, calm take on a MITRE ATT&CK group page / vendor APT report) and skinned with a **cozy, painterly, slice-of-life anime aesthetic**. Serious, scannable content; soft, warm, artistic presentation. The site is itself a portfolio piece, so engineering and security quality matter as much as visuals.

Primary goals: (1) show skills, (2) land a red team internship or job, (3) build a community. Primary audience: recruiters and hiring managers who give it 30 seconds, plus peers who read the blog.

Quality bar: UI and UX come first. The result must look artistic and deliberate, with zero visual inconsistencies, zero logic bugs, and every animation and system working perfectly. If something cannot be made perfect, say so explicitly instead of shipping it half-working.

## 1. How you must work (non-negotiable process)

1. **Plan first.** Before writing code, produce `PLAN.md` with the phase breakdown below, and `DECISIONS.md` where you log every judgment call you make. Ask me questions only if something blocks progress; otherwise decide, log it, and continue.
2. **Work in small verified steps.** After writing each unit (a component, route, migration, policy, effect, API handler), you must **test and verify it before moving on**. Do not stack unverified code.
3. **Verification means evidence, not claims.** For each unit, run the relevant checks and show the output:
   - TypeScript strict typecheck, ESLint, and Prettier pass with zero errors or warnings.
   - Unit tests for all logic (utilities, validators, time-of-day sky logic, reading-time, slug generation, markdown pipeline, obfuscation, rate limiting, front-matter conversion).
   - Integration tests for API routes and server actions (valid input, invalid input, unauthenticated, wrong role, oversized payloads).
   - Database tests for every RLS policy (anon, authenticated non-admin, admin) proving who can read and write what.
   - Browser tests with Playwright for user flows and visual checks (screenshots at 360, 768, 1024, 1440 and 1920 px widths, light and dark theme, reduced-motion on and off).
   - Accessibility checks with axe on every page; manual keyboard-only pass.
4. **Gate rule:** a phase is not complete until its checklist is green. At the end of each phase, write a short report: what was built, what was tested, results, known issues. Fix issues before the next phase. Never silently skip a failing test or weaken a test to make it pass.
5. **Regression discipline:** keep all tests in the repo and run the full suite before finishing each phase. If a later change breaks an earlier phase, fix it immediately.
6. **No placeholders pretending to be real.** Never invent certificates, scores, ranks, CVEs, employers, quotes or statistics. Seed data must be clearly marked `SAMPLE` and be trivially replaceable from the admin panel. Content I have not provided stays as an obviously-labeled sample.
7. **No dead UI.** Every button, link, filter, toggle and form must work, have hover, focus, active, disabled and loading states, and handle errors.
8. **Be honest.** If you cannot test something (for example, no real Supabase project available), say exactly what was not verified and how I can verify it.

## 2. Tech stack (fixed)

- Next.js (latest stable, App Router), React, **TypeScript strict**, Tailwind CSS with design tokens as CSS variables.
- Framer Motion for scroll reveals and orchestrated UI motion; **CSS and lightweight canvas** for ambient effects.
- **Supabase**: Postgres, Storage, Auth with TOTP MFA. Row Level Security on every table.
- Hosting target: **Vercel** on a `*.vercel.app` URL (no custom domain yet; make the site URL a single env var so a domain can be added later without code changes).
- Content rendering: `react-markdown` or MDX with `remark-gfm`, `rehype-sanitize`, `rehype-slug`, and **Shiki** for build-time code highlighting.
- Validation: `zod` on every input, client and server.
- Images: `next/image`, `sharp` for processing and EXIF stripping.
- Fonts: **self-hosted via `next/font`** (no Google Fonts requests). Fraunces (headings), DM Sans (body), JetBrains Mono (labels and metadata only), Caveat (rare handwritten annotations only, optional).
- Comments: **Giscus**. Search: client-side index (Fuse.js or Pagefind) or Postgres full-text search; pick one and log why.
- Testing: Vitest, Playwright, axe-core, Lighthouse CI.
- Package manager: pnpm. Node LTS.

## 3. Design system: "Matcha & Sand"

Implement as CSS variables in `styles/tokens.css`, exposed through the Tailwind config. **Never hard-code colors in components.**

### 3.1 Light theme (default): Matcha & Sand

| Token | Value | Use |
| --- | --- | --- |
| `--bg` | `#E6D9C3` | page background (warm sand) |
| `--surface` | `#EFE5D2` | cards, panels |
| `--surface-raised` | derive slightly lighter than surface | hover and popovers |
| `--border` | `#CBBBA1` | thin 1px borders |
| `--text` | `#2F2A24` | body text |
| `--text-muted` | `#5E5548` | secondary text |
| `--sage` | `#7A8B6A` | fills, bars, chips |
| `--sage-ink` | `#4F6043` | links and sage text |
| `--clay` | `#B8836A` | secondary accent, highlights |

Derive hover, pressed, subtle-fill and focus-ring colors from these. Verify **WCAG AA contrast** (4.5:1 body, 3:1 large text and UI components) for every text/background pair actually used; if a pair fails, adjust the derived token, not the palette identity. Document the contrast table in `DESIGN.md`.

### 3.2 Dark theme: Matcha Night

`--bg #24231F`, `--surface #2E2C27`, `--text #EAE0CF`, `--sage #9CAF8A`, `--clay #D0A088`, plus derived border and muted values. Theme toggle: light / dark / system, persisted, applied **before first paint with no flash** (inline script that sets the attribute, allowed by CSP via nonce). No neon, no saturated colors, no harsh glows anywhere, ever.

### 3.3 Visual language

- Minimalist, clean, cozy, lots of whitespace, soft rounded cards (radius scale 12 / 16 / 24), thin borders, **warm brown-tinted shadows** (never gray or black, never glows on light theme).
- Subtle paper grain: a very low-opacity SVG noise overlay on the background (static, tiny, no performance cost, can be disabled).
- Type scale: define a modular scale with fluid `clamp()` sizes. Headings in Fraunces (soft, slightly optical), body in DM Sans at 16-18px with 1.65 line height, line length 60-75ch for prose. JetBrains Mono only for small uppercase-spaced labels, IDs, tags, dates and report-style fields (`CONFIDENCE: HIGH`).
- Spacing: 4px base scale, generous section padding (96-160px desktop, 64-96px mobile).
- Layout grid: 12-column desktop, max content width \~1120px, prose width \~680px.
- Z-index scale, motion tokens (durations, easings) and radius/shadow tokens all defined once and reused.
- Iconography: one consistent thin-line icon set (e.g., Lucide at 1.5px stroke), no mixed styles.
- Original art only. Build the hero scene, cat, steam, petals and avatar frame as **hand-crafted inline SVG/CSS** in the cozy painterly style. Never use frames, characters or assets from real anime or any copyrighted source. Leave clearly documented slots so I can swap in commissioned illustrations later.

### 3.4 Consistency rules

One spacing scale, one radius scale, one shadow scale, one easing set, one icon style, one button system (primary / secondary / ghost / link, sizes S M L), one card anatomy, one chip/tag component, one section-header component (mono label + serif title + one-line plain-English description). Build a hidden `/design` route (noindex, dev only) that renders every component and state so inconsistencies are visible; remove or gate it in production.

## 4. Animation and motion spec

Principle: **slow, ambient, gentle, like a quiet establishing shot in a slice-of-life series.** Nothing flashy, nothing that distracts from content. Animate only `transform` and `opacity` (plus `filter: blur` on the small reveal where cheap). Target 60fps on a mid-range phone.

### 4.1 Global rules

- Respect `prefers-reduced-motion: reduce`: disable all ambient and parallax motion, replace reveals with instant or simple opacity changes, and keep the site fully usable.
- A visible **"Animations: on/off"** toggle (in footer or header menu), persisted, defaulting to the system preference.
- Pause all ambient animation when the tab is hidden (`visibilitychange`) and when the element is off-screen (`IntersectionObserver`). Resume cleanly.
- **Content must be visible without JavaScript** and must never be hidden by a failed animation (reveal states are applied by JS only after hydration, with a safe fallback).
- No layout shift from animation (CLS = 0 attributable to motion). Reserve space for everything.
- Mobile: reduce particle counts, disable cursor light, simplify clouds.
- Cap total ambient canvas/particle work; provide a performance self-check (log frame time in dev) and auto-degrade if frames drop.

### 4.2 Hero zone (all ambient effects live here and fade out gently as you scroll away)

1. **Page-load title card:** about 0.5s, a centered "episode title" fade-in reading `K4os: Red Team Operator`, then it transitions into the hero. Shown once per session; skipped under reduced motion and on repeat visits in the same session. It must never block interaction or delay LCP noticeably.
2. **Painted-sky band:** 2-3 layered cloud shapes (SVG/CSS gradients) drifting at different speeds with parallax. The sky gradient **changes by the visitor's local time**: morning, golden hour, dusk, night (with a few softly twinkling stars at night). Implement time-of-day as a pure, unit-tested function with explicit hour ranges; add a dev override (`?sky=dusk`) to test each state. Colors stay muted and within the palette family.
3. **Komorebi light rays:** soft diagonal sunlight shafts that slowly shift opacity and angle, like light through leaves.
4. **Drifting petals / dust motes:** fewer than 20 (fewer on mobile), warm-toned, slightly blurred, varied size and depth, slow, hero area only, recycled in an object pool.
5. **Idle avatar breathing:** the K4os profile picture in a soft frame gently floats/scales (about 1-2%). If a layered avatar is later provided, support an occasional blink; build the hook but do not fake it.

### 4.3 Whole-page quiet interactions

- **Scroll reveals:** sections and cards fade up with blur-to-sharp (like a camera focusing); staggered children; trigger once; short distances.
- **Soft hover lift** on cards: a few pixels up with a warm shadow (not glow).
- **Hand-drawn animated underline** on links and section headings (SVG path draw or clip-path), each with a slightly different wobble so it feels hand-made but is deterministic.
- **Cursor light:** a faint warm radial highlight that follows the mouse with easing; desktop with fine pointer only; disabled on touch and reduced motion; never obscures text.
- **Sparkle:** a tiny brief sparkle burst on **only** the "Download Full Dossier" and "Establish Contact" buttons.
- Focus states must be as beautiful as hover states (soft sage ring with offset), never removed.

### 4.4 Tiny scene details

- **Steam rising from a cup** in the Off-Duty Behavior section (SVG, looping, subtle).
- **Sleeping cat** in the footer with a slow breathing loop (and a tiny "zzz" fade). Original illustration.

### 4.5 Dark theme only

- **Fireflies** (small, soft, drifting and pulsing gently) and **rain-on-window** (subtle streaks plus faint drops) in the hero or footer scene. Not shown in light theme.

### 4.6 Verification for motion

For every effect: test on, off, reduced-motion, hidden-tab pause/resume, off-screen pause, mobile reduction, and light/dark. Capture a Playwright trace or recorded frame-timing check proving no long tasks or dropped frames beyond budget. Confirm no effect causes layout shift, scroll jank or content hiding.

## 5. Homepage structure (single scrolling threat-actor profile)

Layout: sticky left sidebar nav on desktop (with active-section highlighting via IntersectionObserver and smooth scroll that respects reduced motion), compact top bar plus slide-in menu on mobile. Every section header has: a small mono label (e.g., `SECTION 03 / CAPABILITIES`), a serif title, and a **plain-language one-liner first** so a non-technical recruiter instantly understands it. Report flavor (`TLP:CLEAR` badge, `Last updated` stamp driven by the profile table, `Status: Active`, `Confidence: High` fields) is seasoning, never an obstacle. Keep humor light and sparse.

Sections, in order:

1. **Executive Summary:** 30-second pitch, stat chips (CPTS, CTF count, tools built, writeups published; counts pulled live from the database), buttons **Download Full Dossier** (public CV PDF) and **Establish Contact**.
2. **Profile / Overview:** who I am, why red teaming, story.
3. **Aliases & Attribution:** K4os, avatar in frame, handles (HTB, THM, GitHub, LinkedIn), `Origin: Pakistan` line.
4. **Motivation:** what drives me, what I'm looking for (red team internship/job), plus a "Collaborate" note (open to CTF teammates and tool contributors).
5. **Capabilities (TTPs):** skills mapped to ATT&CK-style tactic columns (Recon, Initial Access, Execution, Privilege Escalation, Credential Access, Lateral Movement, etc. only where populated), each skill with confidence level (1-5 shown as a calm bar plus a text label) and an evidence note. A plain-language caption above explains what this means. Only show what is in the database; never invent.
6. **Toolset:** each tool as a "malware profile" style card: purpose, language, features, status, repo button, link to its detail page. Two tools at launch: a pentesting tool and an image forensics tool.
7. **Campaigns:** projects and notable CTF efforts as "operations": objective, approach, outcome, tools, and a small `Impact: High/Medium/Low` tag; links to detail pages.
8. **Credentials:** CPTS featured card with a Verify button (official HTB credential link), plus a preview of the CTF certificate wall linking to `/credentials`.
9. **Intel Reports:** latest 3 blog posts as report cards, link to `/blog`.
10. **Activity Timeline:** semester-by-semester journey in "first seen / last seen" style, vertical on mobile, richer on desktop.
11. **Off-Duty Behavior:** the human side. Rom-com anime with beautiful art, music and scenery, light-hearted stories; steam-cup scene; a "Known weaknesses: ramen, unfinished anime backlogs" line. Describe favorite series by name in text only (no copyrighted images or frames).
12. **Communication Channels:** protected email (see Security), LinkedIn, GitHub, HTB, THM, Discord/community link, RSS link.
13. **Footer:** sleeping cat, nav, `security.txt` link, `/security` link, last-updated, RSS, theme and animation toggles.

Section order, ids and nav labels live in one config file so nav, scroll-spy and routes can never disagree.

## 6. Other routes

| Route | Requirements |
| --- | --- |
| `/credentials` | CPTS card plus the **CTF certificate wall**: grid of certificate thumbnails, filter chips (year, platform, event, rank), search, sort, summary stats at the top, **accessible lightbox** (focus trap, ESC to close, arrow-key navigation, swipe on touch, captions, alt text, deep-linkable by id), lazy loading with blur placeholders. Verify buttons wherever a verify URL exists. |
| `/tools`, `/tools/[slug]` | Tool index; detail pages with screenshot/GIF demo (reduced-motion safe, `<video>`/GIF with controls), usage example with copy button, features, requirements, repo link, responsible-use note, changelog. |
| `/campaigns/[slug]` | Case-study pages: objective, approach, tools, outcome, lessons, links to related writeups. |
| `/blog`, `/blog/[slug]` | See section 7. |
| `/feed.xml` | Valid RSS 2.0 (validate in tests). |
| `/security` | "How this site is secured": plain-English explanation of headers, auth, RLS, uploads, CSP, dependencies. |
| `/cv` | Serves the **public** CV PDF (no phone, no home address, metadata stripped) with correct headers and a friendly filename. |
| `/.well-known/security.txt` | Valid per RFC 9116 (Contact, Expires, Preferred-Languages, Canonical). Expiry reminder noted in README. |
| `/sitemap.xml`, `/robots.txt` | Generated; admin and design routes excluded. |
| `404`, `500`, `error.tsx`, `loading.tsx` | Designed in the same cozy style (a sleepy-cat 404 with a way home). |
| Admin | Secret path from env var, see section 8. |

## 7. Blog (Intel Reports)

- Migrate my existing **Jekyll + Chirpy** posts (GitHub Pages blog; repo URL: https://github.com/K4os-1534/K4os-1534.github.io). Write a migration script that converts front matter (title, date, categories, tags, image, pin, math, mermaid), fixes asset paths, converts Liquid tags and Chirpy-specific syntax (prompt blocks, `{: .prompt-tip }`, etc.) to supported components, preserves dates, and generates a **301 redirect map** from old URLs to new ones. Dry-run mode, a report of anything that couldn't be converted, and tests on sample posts.
- Features: post cards, tag pages, tag filter, **search**, reading time, **auto table of contents with scroll-spy**, reading progress bar, **code blocks with language label, line numbers optional, and copy button**, callout blocks (tip/warning/danger/info) styled in the palette, image zoom, footnotes, heading anchors, previous/next, related posts, draft/published/scheduled status, canonical URL, per-post OG image, **Giscus** comments (theme synced to site theme, lazy-loaded), RSS.
- Typography for long reading must be excellent: comfortable measure, serif or sans per my preference in tokens, generous spacing, code blocks that scroll horizontally without breaking layout.
- Safety: render Markdown through the sanitizing pipeline; no raw HTML from the database ever reaches the page unsanitized.
- Keep the old blog live with a banner linking to the new one until new URLs are indexed (provide the banner snippet and redirect instructions in README).

## 8. Admin panel

- Path from env var `ADMIN_PATH` (not linked anywhere, `noindex`). **Obscurity is not the control**; real protection is below.
- Auth: Supabase Auth, **single allowlisted admin account**, **mandatory TOTP MFA** (enroll flow included), session expiry, logout everywhere, login **rate limiting** and lockout, generic error messages, CSRF protection on all mutations, middleware guard on every admin route and server action (check role server-side every time, never trust the client).
- Screens: dashboard (counts, last edits), **Posts** (Markdown editor with live preview, image upload with drag/drop, tags, cover, draft/publish/schedule, slug validation, autosave drafts, unsaved-change warning), **Certifications** (upload, categorize as `professional` or `ctf`, edit, delete, **drag-to-reorder**, verify URL), **CTF events** (name, year, team, rank, platform, certificate image, linked writeup), **Tools**, **Campaigns**, **Skills** (tactic, confidence, evidence), **Timeline**, **Profile and links**, **CV** (upload replacement PDF: validate type and size, **strip metadata**, store, version), **Audit log** (read-only).
- Every form: zod validation, inline errors, loading and success states, optimistic UI only where safe, destructive actions behind a confirmation dialog, full keyboard and screen-reader support. Admin uses the same design system, kept simple and fast.
- All admin mutations write to `audit_log` (who, what, when, before/after summary).
- Provide a **content export/backup** action (JSON plus files) so I can never be locked into the database.

## 9. Data model (Supabase / Postgres)

Create migrations in `/supabase/migrations` and policies in version control:

- `profile` (single row): tagline, summary, motivation, origin, avatar\_path, last\_updated
- `skills`: name, tactic, confidence (1-5), evidence\_note, sort\_order
- `certifications`: name, issuer, issued\_on, verify\_url, image\_path, kind (`professional` | `ctf`), sort\_order
- `ctf_events`: name, year, team, rank, platform, certificate\_image\_path, writeup\_post\_id (nullable FK)
- `tools`: slug, name, purpose, language, features\[\], repo\_url, demo\_media\_path, status, long\_description\_md
- `campaigns`: slug, title, objective, approach, outcome, impact (`low|medium|high`), tools\[\], links\[\]
- `posts`: slug, title, excerpt, content\_md, tags\[\], cover\_path, status (`draft|published|scheduled`), published\_at, reading\_time, legacy\_url
- `timeline_events`: semester, title, description, first\_seen, last\_seen, sort\_order
- `links`: label, url, kind (email stored obfuscated)
- `audit_log`

Requirements: constraints and indexes, `updated_at` triggers, no dangling references, deterministic seed script with clearly labeled `SAMPLE` data, typed client generated from the schema. **RLS on every table:** anon can read only published/public rows; only the admin can write; storage buckets follow the same rule (public read for public assets only, admin write). Prove it with automated policy tests.

## 10. Security requirements (build and document all of it)

- Headers via middleware/config: strict **CSP with nonces** (no `unsafe-inline` for scripts; allow only what Giscus needs), HSTS with preload-ready settings, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (deny camera, mic, geolocation etc.), `frame-ancestors` / X-Frame-Options, COOP/CORP where compatible. Verify with automated header tests and an external scanner result I can reproduce.
- Uploads: whitelist MIME **and** verify magic bytes, size limits, random filenames, **EXIF/metadata stripped** from images with `sharp`, PDF metadata blanked, SVG uploads disallowed or sanitized, no path traversal, malware-safe handling.
- Input: zod validation server-side everywhere, parameterized queries only, output encoding, no `dangerouslySetInnerHTML` except through the sanitized pipeline.
- **Email protection:** never plain text in HTML or page source; either assemble client-side from fragments or use a **contact form** with honeypot, time-trap, rate limit, server-side validation and delivery via a transactional email provider (decision logged). The visible mailto must still work for humans and screen readers.
- Rate limiting on login, contact form and any public write endpoint (Upstash or Supabase-based; log choice).
- Secrets only in env vars; provide `.env.example`; never log secrets; service-role key server-side only; verify the client bundle contains no secrets (automated check).
- Dependency hygiene: `pnpm audit` in CI, lockfile committed, Dependabot/Renovate config, minimal third-party scripts (only Giscus; no trackers).
- Analytics: none by default; optionally a privacy-friendly, cookie-free option behind an env flag.
- Add a **self-penetration-test checklist** (`SECURITY-TESTING.md`) covering auth bypass, IDOR, RLS bypass, XSS in markdown, upload abuse, CSRF, header checks, rate-limit bypass; execute it and record results. I intend to publish a writeup from it.
- `/security` page must accurately reflect what is actually implemented, nothing aspirational.

## 11. UX, accessibility, SEO, performance

- **UX:** recruiter can reach CV, contact, CPTS verification and best project in two clicks or fewer from the first screen. Clear hierarchy, no dead ends, sensible empty states ("No posts yet"), skeleton loaders, friendly error states, consistent microcopy and tone, tap targets of at least 44px, no horizontal scroll at any width.
- **Accessibility:** WCAG 2.2 AA; semantic landmarks; skip-to-content link; logical heading order; visible focus; full keyboard operability (nav, filters, lightbox, admin); ARIA only where needed; alt text for every image (admin forces alt text on upload); decorative SVGs `aria-hidden`; motion respects user settings; screen-reader test notes.
- **SEO and sharing:** unique titles/descriptions, canonical URLs, Open Graph and Twitter cards with generated OG images (palette-matched), JSON-LD (`Person` using alias, `Article`, `BreadcrumbList`), sitemap, robots.
- **Performance budgets:** Lighthouse mobile ≥ 95 Performance, 100 Accessibility, 100 Best Practices, 100 SEO on home, blog index, a post, and credentials; LCP < 2.0s, CLS < 0.02, INP < 200ms; critical CSS minimal, images AVIF/WebP with explicit dimensions, route-level code splitting, ambient effects loaded lazily after first paint. Enforce in Lighthouse CI.
- **Responsive:** mobile-first; verify at 320, 360, 390, 768, 1024, 1280, 1440, 1920 px and landscape phones; test long names, long titles, 0 items, 1 item and 100 items for every list/grid.
- **Browsers:** latest Chrome, Firefox, Safari (including iOS Safari), Edge. Include graceful fallbacks (for example, `backdrop-filter`, `:has()`, view transitions) and test them.
- **Print:** a clean print stylesheet for blog posts and credentials (no animations, no sidebar).
- Privacy: the public site and CV use only the alias **K4os**; **no real name anywhere** in source, metadata, commit author configuration instructions, OG images, alt text or file names. Real info exists only in the downloadable CV, and the public CV omits phone and home address.

## 12. Repository and tooling

```
/app
  (public)/ page.tsx, credentials/, tools/, blog/, campaigns/, security/
  <admin>/ (protected, path from env)
  api/
/components  (sections/, ui/, effects/, admin/)
/lib         (supabase/, markdown/, security/, sky/, rate-limit/)
/styles      (tokens.css, motion.css, prose.css)
/public      (cv.pdf, og/, .well-known/security.txt)
/scripts     (migrate-chirpy.ts, seed.ts, strip-metadata.ts)
/supabase    (migrations/, policies.sql, tests/)
/tests       (unit/, integration/, e2e/, a11y/, security/)
```

- Husky + lint-staged, conventional commits, GitHub Actions CI (typecheck, lint, unit, integration, e2e, axe, Lighthouse CI, audit, secret scan).
- Documentation: `README.md` (setup, env vars, Supabase setup steps, deploy to Vercel, how to rotate keys, how to add a custom domain later, how to run every test), `DESIGN.md` (tokens, contrast table, motion rules), `DECISIONS.md`, `SECURITY-TESTING.md`, `CONTENT-GUIDE.md` (exactly what content I must supply and in what format).

## 13. Build phases (complete and verify each before the next)

1. **Foundation:** repo, tooling, CI, tokens, fonts, theme system (no flash), layout shell, nav, `/design` component gallery. *Verify:* contrast table, theme persistence, responsive nav, axe clean.
2. **Static homepage:** all 13 sections with sample data, no motion yet. *Verify:* visual review screenshots at all widths in both themes, keyboard pass.
3. **Database, RLS, seed:** migrations, policies, typed client, seed. *Verify:* RLS tests for anon/non-admin/admin on every table and bucket.
4. **Public data wiring and secondary pages:** credentials wall and lightbox, tools, campaigns, security page, CV route, security.txt, sitemap, robots, 404/500. *Verify:* filters, lightbox a11y, empty and large data states.
5. **Auth and admin:** login, MFA, rate limit, CRUD for everything, uploads with stripping, audit log, backup export. *Verify:* auth bypass attempts, role checks, upload abuse tests, form validation, e2e CRUD flows.
6. **Blog:** renderer, TOC, search, tags, comments, RSS, OG images, Chirpy migration plus redirects. *Verify:* migration tests on real sample posts, RSS validation, sanitization/XSS tests, redirect map tests.
7. **Animation pass:** title card, painted sky with time-of-day logic, rays, petals, avatar breathing, reveals, underlines, cursor light, sparkle, steam, cat, dark-only fireflies and rain, animation toggle. *Verify:* section 4.6 in full.
8. **Hardening and QA:** CSP/headers, self-pentest checklist executed, Lighthouse budgets, cross-browser, print, final consistency audit against `/design`, copy proofreading, broken-link check, bundle-secret scan.
9. **Launch kit:** deploy instructions, post-deploy smoke tests, redirect and Search Console steps, announcement checklist.

## 14. Content I will supply (build with sample data until then)

public CV PDF; avatar image; CPTS credential URL; CTF certificate images with event/year/team/rank/platform; tool repo links, screenshots/GIFs and descriptions (pentesting tool, image forensics tool); blog repo URL; HTB/THM/GitHub/LinkedIn/Discord links; short bio, motivation and timeline by semester; list of favorite anime for the Off-Duty section; commissioned or original hero/cat/cup art (optional, use built-in SVG art until then); contact email and preferred contact method (form vs obfuscated mailto).

## 15. Final definition of done

The project is done only when all of the following are true and demonstrated with evidence:

- Every phase checklist is green and all tests pass in CI from a clean clone.
- Every page, state and component matches the design system with no visual inconsistency across breakpoints and both themes.
- Every animation works as specified, degrades correctly (reduced motion, toggle, hidden tab, mobile) and causes no layout shift or jank.
- Every admin flow works end to end and cannot be abused (auth, MFA, RLS, uploads, rate limits verified).
- No secrets in the client, no real name in the public site, public CV is metadata-stripped.
- Lighthouse and accessibility budgets are met.
- Documentation is complete and a new developer could deploy it in under 30 minutes.
- You provide a final report listing: what was built, what was verified and how, anything that could not be verified, and recommended next steps.

Start now by producing `PLAN.md` and `DECISIONS.md`, then begin Phase 1. Do not proceed to a new phase until the previous one's verification report is complete.
