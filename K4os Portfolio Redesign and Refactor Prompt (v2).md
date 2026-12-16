# K4os Portfolio: Redesign and Refactor Prompt (v2)

Paste everything below the line into your AI coding agent. Before you do, put your avatar file in the repo at `/public/brand/k4os-avatar-source.jpg` and fill the \[FILL\] items.

---

## 0. Context: read this first

You are continuing an existing project, not starting a new one. A Next.js + TypeScript + Tailwind + Supabase portfolio for the alias **K4os** already exists in this repository. Phases 1 to 7 of the original master prompt (v1) are implemented: foundation, static homepage, database and RLS, public pages, auth and admin, blog, and animation pass. Phases 8 (hardening and QA) and 9 (launch kit) are not done.

The owner has rejected the current design (a threat-actor-report concept on a single long, text-heavy page). This prompt redesigns the site and removes several features. **Priority when instructions conflict: this v2 prompt, then v1, then your own preferences.** Anything in v1 that v2 does not change stays fully in force: the stack, security requirements, admin hardening, RLS, the test-and-verify process, accessibility, performance budgets, tooling and documentation.

## 1. Mission

Make the site a visual, minimal, cozy, artistic place that feels like it belongs to K4os and nobody else. **K4os, the cat avatar, is the main character, like the protagonist of a slice-of-life anime, and the home page is his room at golden hour.** Within two seconds a visitor should feel that this whole place is his, with very little text: the site shows rather than tells.

Goals are unchanged: show skills, land a red team internship or job, build a community. Recruiters must still reach the CV, contact, CPTS verification and the tools in two clicks or fewer. Public identity is the alias K4os only, never a real name.

## 2. Quality bar (strongest emphasis in this prompt)

The owner cares more about this than about anything else. Everything visible must be **beautiful, attractive, deliberate and production grade**.

**What 'AI slop' looks like (all banned):** generic gradient blobs; glassmorphism and frosted panels; purple-blue gradients; neon or glowing effects; emoji used as icons; mixed icon styles or mixed stroke weights; default Tailwind or shadcn look with a recolor; centered hero plus three identical cards templates; stock-looking or generic clip-art illustrations; random sparkles and decorative noise with no purpose; lorem ipsum; grey placeholder boxes visible in the final product; inconsistent corner radii, shadows or spacing; text crammed into walls; art that looks auto-generated and unrefined.

**What is required instead:**

- One hand behind everything. Every icon, button, chip, card, illustration, empty state and loader shares one stroke language, one palette, one grain texture, one light direction and one corner-radius family. If two elements could look like they came from different sites, fix one of them.
- **Light direction:** warm golden light enters from the window at upper left. Shadows fall toward the lower right and are warm brown, never grey or black.
- Composition with intent: clear focal point, generous whitespace, a calm spacing rhythm on an 8px base, aligned edges, balanced visual weight on every screen.
- Craft: no jagged or clipped edges, no pixel-misaligned strokes, no layout jumps, no default browser controls, no unstyled scrollbars, custom text selection color, custom focus rings that are as beautiful as hover states.
- Words are short, warm and plain, in K4os's own first-person voice ('Hi, I'm K4os'). No jargon first. No report-style labels, no TLP badges, no 'confidence' fields.

### 2.1 Mandatory visual self-review loop

Whenever you finish **any** visual piece (an illustration, icon set, component, page, animation), do this before moving on:

1. Render it and take screenshots with Playwright at the relevant sizes (mobile 390, tablet 768, desktop 1440, wide 1920) in light and dark themes. For animation, capture several frames across the loop.
2. **Look at the screenshots with your vision ability** and answer in writing, honestly and critically:
   - Is this the best I can make? Is it production quality, something a professional designer would ship?
   - What is the weakest part? (composition, spacing, color harmony, edge quality, stroke weight, alignment, contrast, motion smoothness)
   - Does it match the stroke, palette, grain and light direction of everything else already built?
3. Fix the weakest part and re-check. Do at least one critique-and-improve round even when it looks fine, and repeat until you can truthfully answer yes. After five rounds without success, stop and report exactly what limits you and what a human illustrator should do.
4. Log every review in `VISUAL-REVIEW.md`: item, viewport, screenshot path, your answers, verdict, changes made. Never skip a review and never mark yes just to proceed.

## 3. Careful refactor protocol

This is a refactor of working software. Do not break what works.

1. **Safety net first.** Create branch `redesign-v2` and tag the current commit `pre-redesign`. Run the full existing test suite and record the baseline. Export the current database content (all tables) to JSON under `/archive/pre-redesign/` before any destructive migration.
2. **Audit before touching code.** Produce `AUDIT.md`: every route, component, API handler, server action, table, RLS policy, admin screen, script, dependency, env var and test, each marked keep, modify, remove or new, plus risks. Include a search of the codebase for every raw hex value and every use of `#D8DDC5` (see section 4.3).
3. **Plan next.** Write `PLAN-V2.md` with the order of work (section 11) and update `DECISIONS.md` with every judgment call.
4. **Small, reversible steps.** One concern per commit, conventional commit messages. Run typecheck, lint, unit, integration and e2e tests before and after every step. Never force-push, never rewrite history.
5. **Replace before you delete.** Build the new thing, switch to it, verify, and only then remove the old one in its own commit. Database migrations are forward and reversible (up and down scripts), tested on a copy first.
6. **Tests are never silently weakened.** Tests for removed features are deleted deliberately and listed in the report. Tests for surviving features must keep passing. Add new tests for everything new.
7. **No leftovers.** Remove dead code, unused components, unused CSS, unused dependencies, unused env vars, old docs and old routes. Run a dead-code check and `pnpm audit`.
8. **Old URLs:** `/blog` and `/blog/*` redirect (301) to `/writeups`; `/security` redirects to `/`; `/feed.xml` returns 410 Gone. Test all three.

## 4. Design system v2

### 4.1 Art direction: soft gouache, built in code

No painter is available and no AI-generated image plates are to be used. Build all art as **inline SVG and CSS** in a soft painterly (gouache) look: layered flat shapes with soft edges, gentle gradients **inside a tight palette**, subtle hand-wobbled edges (a very light SVG displacement applied to shapes, deterministic), and paper grain. For performance, ship the grain as a tiny pre-rendered tiled texture, not a live `feTurbulence` filter, and avoid animating large blurs or filters.

- **Scenery has no black outlines.** It is soft and painted.
- **K4os is the only outlined thing in the world.** He keeps his bold marker outline, which makes him pop as the protagonist. Small props near him (cup, laptop) may use a thinner softened outline only if it still looks right; review them visually.
- Build every illustration as a separate component with a documented slot so a commissioned illustration can replace it later without code changes elsewhere.

### 4.2 The avatar (the visual identity)

The owner's avatar is a hand-drawn white cat head: thick black marker outline, very large black eyes with red pupils, angry slanted eyebrows, pink blush, three grey forehead stripes and a tiny body with feet.

- Use `/public/brand/k4os-avatar-source.jpg` as the source. Produce a clean **transparent-background SVG** (vector trace, then manual cleanup) that preserves proportions, line wobble and colors exactly. **Never restyle, 'improve' or redraw the character.** The avatar's own colors, including its bright red eyes, stay untouched even though the site accent is a muted red.
- Split it into layers (head, outline, eyes, pupils, blush, stripes, body) so you can animate **breathing** (about 1 to 2 percent scale float) and an occasional **blink**. Any extra pose (happy, sleeping, confused) must be built only by transforming those layers and must still look unmistakably like the original. If a pose is not faithful, do not ship it.
- Also generate from it: favicon set, apple-touch icon, OG image, theme-color.
- Build the avatar as a single `<Avatar pose=... />` component so a 3D model and a chatbot can replace it later. **Reserve a layout slot** on Home (bottom right) for a future chat bubble. The slot renders nothing visible and no dead button now.

### 4.3 Palette: Matcha & Sand with Ember

Tokens live only in `styles/tokens.css` and the Tailwind config. **No raw hex values anywhere else.** Add a lint rule or test that fails on raw hex outside the tokens file.

| Token | Light | Use |
| --- | --- | --- |
| `--bg` | `#E6D9C3` | page |
| `--surface` | `#EFE5D2` | cards |
| `--border` | `#CBBBA1` | hairlines |
| `--text` / `--text-muted` | `#2F2A24` / `#5E5548` | copy |
| `--ember` | `#A8483F` | primary fills: buttons, active tab, verify buttons (the muted red from the avatar's eyes) |
| `--ember-ink` | `#8F3B34` | links and small red text |
| `--ember-wash` | `#E3C5B5` | chip and hover backgrounds, selection color |
| `--sage` / `--sage-ink` | `#7A8B6A` / `#4F6043` | supporting color: plants and secondary details |
| `--clay` | `#B8836A` | wood and warm props only |
| `--blush` | `#E8C3C0` | petals and cheek-pink details |
| `--honey` | `#E6C48A` | golden-hour light only, at 15 to 25 percent opacity |

Dark theme (the same room at night: lamp glow, dusk window) starting points to verify and tune: bg `#24231F`, surface `#2E2C27`, text `#EAE0CF`, ember `#C9695E`, ember-ink `#E29A90`, ember-wash `#4A2E2A`, sage `#9CAF8A`, clay `#D0A088`, blush `#D9A9A8`.

- Verify WCAG AA for every text and background pair actually used, in both themes, and record the table in `DESIGN.md`. If a pair fails, adjust the derived token, not the palette identity.
- Ember is the one accent. At most one Ember primary button per view.
- **The owner dislikes `#D8DDC5`** (a pale sage tint apparently present in the current build, or a tint derived from sage). Find every use and every equivalent derived tint. Where it served as an accent or highlight, replace it with Ember tokens. Where it served as a neutral, replace it with `--surface` or `--border`. Confirm visually that nothing looks washed out or out of theme afterwards.
- Fonts stay as in v1 (Fraunces headings, DM Sans body). JetBrains Mono only for tiny labels such as years. A handwritten font only for rare small annotations.

### 4.4 Components and icons

- One component kit: buttons (primary in Ember, secondary, ghost, sizes S M L), chips, cards, tiles, section headers, dialogs, tooltips, loaders, empty states. Cards are paper-like: soft radius, hairline border, warm shadow, subtle grain. Hover lifts a few pixels with a warm shadow. Keep the tiny sparkle only on Download CV and Contact.
- **Custom icon set** in one family: 24px grid, 1.75px stroke, round caps and joins, soft corners, optional Ember or sage accent dot. If you start from an open-source set, normalize every icon, hand-adjust them and review them side by side. Required: nav, UI actions, social handles (HTB, THM, GitHub, LinkedIn, Discord), skill tactics, status, arrows, external link, download, mail, close, filter.
- Maintain the hidden, noindex `/design` gallery showing every component, icon, state, illustration and the palette in both themes. Use it for the consistency audit.

## 5. Information architecture

Top navbar on every page, solid and paper-like (no glass), with an Ember hand-drawn underline on the active tab: **Home, Work, Credentials, Writeups, About**, plus **Download CV** (ghost) and **Contact** (primary, opens a panel). On mobile, a compact bar with the avatar mark and a menu button opening a roomy sheet with the five items, CV and Contact. No page-transition wipes; content simply fades in softly.

Routes: `/`, `/work`, `/work/tools/[slug]`, `/work/projects/[slug]`, `/credentials`, `/writeups`, `/about`, `/cv`, `/.well-known/security.txt`, `/sitemap.xml`, `/robots.txt`, custom `404`, `error`, `loading`, and the admin route. Section order, ids, nav labels and routes live in one config file.

**Footer:** slim, with the alias, a small K4os sleeping vignette if it matches the art (otherwise nothing), and the `security.txt` link. No second cat character.

## 6. Pages

Every page is visual first, with very little text. Spacing is generous everywhere: large padding, wide gaps, few items per row. Nothing is cramped.

### 6.1 Home: K4os's room at golden hour

One screen with no scrolling on desktop (nav height subtracted; scroll only as a graceful fallback on very short viewports, never clipping content). Composition, back to front:

- **Back layer:** warm wall, soft honey light shafts and floating dust motes.
- **Window (upper left):** a sakura branch in bloom and golden sky, light spilling into the room.
- **Mid layer:** K4os in the center (idle breathing, occasional blink), one short tagline below, then three buttons: **See my work**, **Credentials**, **Download CV** (the only Ember primary here is Download CV or See my work, pick one and log it).
- **Stat chips (upper right):** CPTS, CTF count, tools count, pulled live from the database.
- **Front layer:** the desk edge with a monitor (a soft warm screen, not green-on-black hacker clichés), a lamp and a cup with rising steam, plus one plant at the left.
- Minimal: a few well-chosen objects, lots of calm space. Petals drift between layers, some behind and some in front of K4os.
- Mobile gets a recomposed portrait version of the same room, not a shrunken desktop scene.

### 6.2 Work

Tools first: two large cards (pentest tool, image forensics tool), each with original illustrated art, name, one short line, status chip and an Open button to its detail page. Then projects as cards with small illustrated covers. Then skills as **icon tiles with level dots** (honest levels, plain-language labels, an evidence note on hover or focus). Detail pages for tools and projects are visual first: demo media, short description, features as icon chips, usage with copy button, repo button, responsible-use note.

### 6.3 Credentials

A featured CPTS card with badge art and a **Verify** button, then the CTF certificate wall: a three-column grid of thumbnails with filter chips (year, platform, event, rank), search, summary stats, an accessible lightbox (focus trap, ESC, arrow keys, swipe, captions, deep links) and lazy loading with soft placeholders. If a verify URL is missing, the button opens a friendly dialog saying the link is coming. Never a dead button and never a fake link.

### 6.4 Writeups (blog cards only)

The on-site blog is gone. This page is a grid of cards, each with a small illustrated cover, the **title**, a **two-line description** (hard character limit plus a CSS two-line clamp, tested) and a **Read on blog** button that opens the exact article on the owner's Jekyll blog in a new tab with `rel="noopener noreferrer"` and a screen-reader label that says it opens in a new tab. Blog URL: \[FILL\]. Cards are created, edited, reordered and hidden from the admin panel.

### 6.5 About

A large K4os pose or scene, a short bio (about 50 words), handle icons (HTB, THM, GitHub, LinkedIn, Discord) and small sticker-style facts (Red team, Pakistan, Open to collaborate). One short Collaborate note for CTF teammates and tool contributors. No long text blocks.

### 6.6 Contact panel

Opens from the navbar and from relevant buttons: a small letter-style panel with focus trap, ESC to close and return of focus. Contains the protected email (v1 rules: never plain text in source, or a protected form with honeypot, time-trap and rate limit) plus links. Works with keyboard and screen readers.

### 6.7 States and extras

Designed 404 (K4os confused), error page, loading states in the art style (a tiny blinking K4os), empty states (K4os shrugging), skeletons that match the cards. Print stylesheet for the credentials page. Social preview images featuring K4os and the room.

## 7. Motion (replaces v1 section 4 where different)

Same principles as v1: slow, ambient, gentle, only transform and opacity, `prefers-reduced-motion` respected, an on/off animation toggle, pause when the tab is hidden or the element is off-screen, no layout shift, content visible without JavaScript, reduced load on mobile.

**Keep:** drifting petals (under 20, fewer on mobile, with two depth planes so some pass behind cards and a few in front, never covering text for long), golden light shafts and dust motes, the sakura branch swaying, **one shared wind system** (a gentle gust every 8 to 20 seconds drives petals, branch and steam together), avatar breathing and blink, soft hover lift, hand-drawn animated nav underline, sparkle on Download CV and Contact only, steam from the cup, subtle mouse parallax across the room layers (desktop, fine pointer only), soft scroll reveals on pages that scroll.

**Remove:** the painted-sky band and time-of-day sky, the title card (use a 0.6 second soft scene fade-in instead), the cursor light, page transitions, the separate sleeping cat, rain and fireflies unless they look genuinely good in the night variant (decide through visual review and log it).

Verify every effect as in v1 section 4.6, and test petal layering against cards on every page.

## 8. Removals and data changes

Remove completely, with their routes, components, tables, admin screens, dependencies, tests and docs:

- The on-site blog: article pages, Markdown editor and renderer, Shiki, TOC, post search, reading time, per-post OG images, tags pages, and the Chirpy migration script and redirect map.
- RSS (`/feed.xml`) and Giscus (including its CSP allowances, so tighten the CSP and rerun the header tests).
- The `/security` page and every link to it (keep `security.txt`).
- The timeline section, table and admin screen.
- 'Learning in progress' and the Off-Duty / 'beyond security' section: the owner's anime and art taste shape the look only, never a text section.
- All threat-actor framing: ATT&CK-column layout, TLP badge, 'Aliases & Attribution' style headings, report-style labels, the sticky left sidebar and the single long homepage.

**Database:** replace `posts` with `blog_cards`: `id`, `title` (max 80), `description` (max 160), `url` (https only, validated, host allowlist in env `BLOG_ALLOWED_HOSTS`), `tag` (optional), `motif` (enum of built-in cover illustrations), `cover_path` (optional upload), `sort_order`, `published`, `is_sample`, timestamps. Drop `posts` and `timeline_events` only after archiving them to JSON. Provide an optional one-time script (dry run first) that turns existing posts with a `legacy_url` into `blog_cards` for the owner to review. Rewrite RLS and policy tests (public reads published cards only; admin writes).

**Admin:** replace the Posts screen with **Writeups** (create, edit, delete, drag to reorder, publish toggle, live card preview, character counters, URL validation, unsaved-changes warning). Remove the Timeline screen. Update the dashboard counts. Everything else in the admin stays, with its v1 security rules and audit log, restyled with the new design system.

## 9. Nothing empty, nothing dead

- No page may ever look empty and no button, link, chip, filter or toggle may do nothing. Wherever real content is missing, add tasteful **sample content** so every page looks finished (cards, tools, projects, certificates, writeups).
- Mark all of it with an `is_sample` flag in the database. Sample items show a small, discreet 'Sample' ribbon on the public site (controlled by `SHOW_SAMPLE_BADGES`, default on) so fake items can never pass as real credentials. The admin gets a one-click 'hide all samples' action and a filter for samples. Never invent certifications, ranks or claims presented as real.
- Keep `SAMPLES-REPORT.md` updated as you go. **At the end, report every sample item added: where it is, what it stands in for, and how the owner replaces it.**
- Admin empty lists and error states are designed too.

## 10. Verification (v1 process plus extras)

All v1 rules stay: evidence not claims, full test suite, RLS tests, Playwright, axe, Lighthouse budgets, gate per phase, honest reporting. Add:

- **Visual regression baselines** with Playwright screenshots (390, 768, 1440, 1920; light and dark; reduced motion on and off) for every page and state, reviewed by the section 2.1 loop.
- Performance: scene SVGs lazily loaded after first paint, total home scene under about 150 KB gzipped, no animated large blurs, particle and parallax budgets with automatic degradation on slow frames.
- Tests for: redirects, 410 on feed, `blog_cards` validation (length, https, allowlist, two-line clamp), admin CRUD, reorder, publish toggle, sample badges, contact panel focus trap, lightbox, raw-hex lint, removed routes truly gone, CSP without Giscus.
- Rerun the self-pentest checklist (without the removed `/security` page) and record results.

## 11. Order of work (complete and verify each before the next)

- **R0 Safety net and audit:** branch, tag, baseline tests, database export, `AUDIT.md`, `PLAN-V2.md`.
- **R1 Design foundation:** tokens and Ember palette (including the `#D8DDC5` cleanup), avatar SVG pipeline and layers, custom icon set, component kit, `/design` gallery. Visual review loop on each.
- **R2 Structural refactor:** new routes and navbar, redirects, `blog_cards` migration, removals in separate commits, CSP tightening, tests updated deliberately. Site stays working throughout.
- **R3 The room:** every layer of the Home scene and all prop, tool, project, skill, CPTS and writeup-motif illustrations, with the visual review loop for each and a combined review of the whole scene.
- **R4 Pages:** Home, Work and detail pages, Credentials, Writeups, About, Contact panel, 404 and error, empty and loading states, mobile recompositions, sample content.
- **R5 Motion:** wind system, petals with depth planes, light, branch, steam, parallax, toggles, reduced motion, performance checks.
- **R6 Admin:** Writeups cards screen, sample flags and hide action, dashboard, restyle.
- **R7 Hardening and QA** (v1 phase 8): headers, pentest checklist, Lighthouse, accessibility, cross-browser, print, final consistency audit against `/design`, copy proofreading, broken-link and dead-button crawl, secret scan.
- **R8 Launch kit** (v1 phase 9): deploy steps, smoke tests, social previews check, announcement checklist.

## 12. Final report (required)

End with one report covering: what changed and what was removed; the test and verification evidence; the `VISUAL-REVIEW.md` summary including anything you could not make production quality and what a human illustrator should do; **the full samples list from `SAMPLES-REPORT.md`**; anything unverified and how to verify it; recommended next steps (commissioned art, the 3D avatar and chatbot slot, custom domain).

**Start now with R0.** Do not write feature code until `AUDIT.md` and `PLAN-V2.md` exist and the baseline tests are recorded.
