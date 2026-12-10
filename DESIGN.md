# Design system — "Matcha & Sand"

> The reference for every visual decision on the site. If a value is here, it
> lives in code as a token and is enforced by a test. If a value is not here, it
> does not belong on the site.
>
> Live gallery of every component and state: `/design` (development only).

## 1. Principles

1. **Cozy, calm, deliberate.** A threat-actor report written by someone who
   likes quiet afternoons. Serious and scannable content; soft, warm presentation.
2. **One of everything.** One spacing scale, one radius scale, one shadow scale,
   one easing set, one icon style, one button system, one card anatomy, one chip,
   one section header. The `/design` route exists to make any second version obvious.
3. **Colours live in exactly one file.** `styles/tokens.css` is the only place a
   colour value may be written. Components use tokens, never literals.
4. **Nothing moves unless it earns it.** Motion is ambient and slow; it never
   delays, hides or repositions content.
5. **Measured, not assumed.** Contrast, type continuity and palette usage are
   checked by tests (section 9), not by eye alone.

## 2. Colour

### 2.1 Core palette

The nine colours named in the brief. These are fixed; derived tokens adapt to
them, never the other way round.

| Token              | Light (Matcha & Sand) | Dark (Matcha Night) | Role                                      |
| ------------------ | --------------------- | ------------------- | ----------------------------------------- |
| `--bg`             | `#E6D9C3` warm sand   | `#24231F`           | Page background                           |
| `--surface`        | `#EFE5D2`             | `#2E2C27`           | Cards, panels                             |
| `--surface-raised` | `#F6EFDF`             | `#38352F`           | Hover, popovers, menus                    |
| `--border`         | `#CBBBA1`             | `#45413A`           | Thin decorative 1px borders               |
| `--text`           | `#2F2A24`             | `#EAE0CF`           | Body text                                 |
| `--text-muted`     | `#5E5548`             | `#B5AA95`           | Secondary text                            |
| `--sage`           | `#7A8B6A`             | `#9CAF8A`           | **Decorative** fills, illustration        |
| `--sage-ink`       | `#4F6043`             | `#B6C6A2`           | Links, and the primary button fill        |
| `--clay`           | `#B8836A`             | `#D0A088`           | **Decorative** accent strokes, highlights |

Two of the brief's colours cannot carry text or information on their own:

- `--sage` against sand is **2.6:1** and `--clay` against sand is **2.3:1**. Both
  fail the 3:1 minimum for meaningful graphics. They are therefore used only for
  decoration — illustration, soft fills, underline strokes — never for text,
  icons that convey meaning, or information-bearing bars.
- Where sage or clay must be _read_, the derived inks below stand in.

### 2.2 Derived tokens

| Token                                 | Light                 | Dark                  | Why it exists                                                                                                                |
| ------------------------------------- | --------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `--border-strong`                     | `#81745C`             | `#8A8375`             | Form-control edges need 3:1 against both `bg` and `surface`; the decorative border is only 1.5:1                             |
| `--sage-ink-hover`                    | `#58694B`             | `#C4D3B1`             | Primary button hover; stays dark enough for its cream label                                                                  |
| `--sage-ink-pressed`                  | `#43523A`             | `#A3B58F`             | Primary button pressed                                                                                                       |
| `--on-sage-ink`                       | `#F6EFDF`             | `#1F2A19`             | Label on the primary button. Dark text on `--sage` is 3.9:1 and cream on it is 3.2:1, so neither may sit on the plain accent |
| `--sage-subtle`                       | `#D9DFC6`             | `#3A4232`             | Chip fill, confidence-bar track, table heads                                                                                 |
| `--clay-subtle`                       | `#ECD6C4`             | `#4A3830`             | Highlighter fill                                                                                                             |
| `--clay-ink`                          | `#7A4E36`             | `#E2B79F`             | Clay as text: dates, report fields                                                                                           |
| `--focus-ring`                        | `#4F6043`             | `#B6C6A2`             | The one focus colour                                                                                                         |
| `--info` / `--info-subtle`            | `#465A6B` / `#D8E0E4` | `#A9C0CF` / `#2F3A42` | Callouts, report fields                                                                                                      |
| `--success` / `--success-subtle`      | `#4A6B3F` / `#DCE6CF` | `#ADC79C` / `#33402C` | Callouts, "verified"                                                                                                         |
| `--warning` / `--warning-subtle`      | `#7F5A1C` / `#F0DFB6` | `#DCBD7E` / `#443A26` | Callouts                                                                                                                     |
| `--danger` / `--danger-subtle`        | `#943F35` / `#F0D3CA` | `#E0A096` / `#48312D` | Callouts, destructive actions                                                                                                |
| `--overlay`                           | warm scrim 50%        | dark scrim 62%        | Behind menus, dialogs, the lightbox                                                                                          |
| `--shadow-rgb`                        | `62 48 34`            | `8 6 3`               | All shadows are tinted from this                                                                                             |
| `--selection-bg` / `--selection-text` | `#C9D4B4` / `#2F2A24` | `#4A5A40` / `#EAE0CF` | Text selection                                                                                                               |
| `--grain-opacity`                     | `0.05`                | `0.06`                | Paper grain strength                                                                                                         |
| `--cursor-light`                      | cream 16%             | warm 7%               | Ambient cursor highlight; must not push text under AA                                                                        |

Status colours stay inside the warm, muted family. There is no neon and no
saturated colour anywhere in either theme.

### 2.3 Themes

- The theme is an attribute on `<html>`: `data-theme="light"` or `data-theme="dark"`.
- An inline script in the root layout applies the stored choice **before the
  first paint**, so there is no flash of the wrong theme.
- Without JavaScript no attribute is written, and a `prefers-color-scheme`
  block supplies the dark values instead. A test keeps that block identical to
  the real dark theme.
- The toggle offers **light / dark / system**, persisted in `localStorage`.

## 3. Typography

All four families are self-hosted through `next/font/local`; the browser never
contacts a font CDN.

| Family             | Role                                                                                                    |
| ------------------ | ------------------------------------------------------------------------------------------------------- |
| **Fraunces**       | Headings. Soft, slightly optical; the serif voice of the report                                         |
| **DM Sans**        | Body, UI. 16–17.5px at a 1.65 line height                                                               |
| **JetBrains Mono** | Small uppercase-spaced labels, ids, tags, dates and report fields (`CONFIDENCE: HIGH`). Never for prose |
| **Caveat**         | Rare handwritten annotations only                                                                       |

### 3.1 Type scale

Fluid: each step interpolates linearly between its size at 360px and its size at
1440px (ratio 1.2 growing to 1.25). Prose is capped at 60–75ch (`--prose-width: 680px`).

| Step           | 360px | 1440px | Line height | Use                  |
| -------------- | ----- | ------ | ----------- | -------------------- |
| `text-xs`      | 12    | 12     | 1.5         | Mono labels only     |
| `text-sm`      | 14    | 14     | 1.6         | Captions, metadata   |
| `text-base`    | 16    | 17.5   | 1.65        | Body                 |
| `text-lg`      | 19    | 22     | 1.5         | Lede, card titles    |
| `text-xl`      | 23    | 27     | 1.3         | Sub-section headings |
| `text-2xl`     | 28    | 34     | 1.25        | Section titles       |
| `text-3xl`     | 33    | 43     | 1.2         | Page titles          |
| `text-4xl`     | 40    | 53     | 1.15        | Hero                 |
| `text-display` | 48    | 66     | 1.1         | Hero display only    |

## 4. Spacing and layout

- **Spacing:** one 4px base scale (`--spacing: 0.25rem`, i.e. Tailwind's
  `1` = 4px). No value outside the scale.
- **Section padding:** `--section-padding`, 64px on mobile to 160px on desktop.
- **Grid:** 12 columns on desktop, max content width `--container-max: 1120px`,
  prose width 680px, gutter `--gutter` (20px → 40px).
- **Breakpoints** (mobile-first, minimum widths): `sm` 480 · `md` 768 · `lg` 1024 ·
  `xl` 1280 · `2xl` 1536.
- **Tap targets:** at least `--tap-target: 44px`.

## 5. Radius, borders, shadows, stacking

| Scale   | Values                                                                                                                                                     |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Radius  | `sm` 12px (buttons, chips, inputs) · `md` 16px (cards) · `lg` 24px (panels, hero) · `full` (avatars, round buttons)                                        |
| Border  | 1px `--border` decorative · 1px `--border-strong` for form controls                                                                                        |
| Shadow  | `sm`, `md`, `lg` — always `--shadow-rgb` tinted, warm brown in light, deep warm charcoal in dark. Never grey, never black, never a glow on the light theme |
| Z-index | `raised` 10 · `sticky` 30 · `header` 40 · `overlay` 50 · `modal` 60 · `toast` 70                                                                           |

## 6. Motion

Tokens live in `styles/motion.css`.

| Token                | Value                            | Use                       |
| -------------------- | -------------------------------- | ------------------------- |
| `--duration-fast`    | 150ms                            | Hover, focus, colour      |
| `--duration-base`    | 240ms                            | Menus, toggles            |
| `--duration-slow`    | 420ms                            | Reveals, dialogs          |
| `--duration-ambient` | 12s                              | Breathing, steam, drift   |
| `--ease-out-soft`    | `cubic-bezier(0.22, 1, 0.36, 1)` | Arrives gently            |
| `--ease-in-out-soft` | `cubic-bezier(0.65, 0, 0.35, 1)` | Leaves and arrives evenly |
| `--ease-gentle`      | `cubic-bezier(0.4, 0, 0.2, 1)`   | General purpose           |
| `--reveal-distance`  | 16px                             | Reveals travel no further |

Rules:

- Only `transform` and `opacity` are animated (plus a small `filter: blur` on reveals).
- `prefers-reduced-motion: reduce` and the site's "Animations" toggle produce the
  **same** outcome through one switch variable (`--motion-allowed`).
- Content is never hidden by an animation: reveal states are applied by
  JavaScript after hydration, so the server-rendered page is already complete.
- Ambient animation pauses when the tab is hidden or the element is off-screen.
- One observer tracks the public scenes. Motion runs one-shot section and card
  reveals after hydration, with small offsets and capped stagger. The title card
  is a separate pointer-transparent overlay and leaves the main heading in place.
- The scene uses original vector art and one transparent canvas. The pool holds
  up to 17 particles on desktop or eight on compact and touch layouts. Fireflies
  and rain share that cap and only run in dark theme. The canvas paints at about
  30 frames per second while the document targets 60. Sustained slow frames
  reduce the pool and cadence and disable parallax for that scene instance.
- The hero uses the viewer's clock. Morning runs from 06:00 to 14:59, golden hour
  from 15:00 to 17:59, dusk from 18:00 to 19:59 and night from 20:00 to 05:59.

## 7. Iconography

Lucide, one family, stroke width 1.5. Icons are decorative unless they are the
only content of a control, in which case the control carries an accessible name.

## 8. Contrast record

Generated by `pnpm design:contrast -- --write`. Do not edit by hand; a test fails
if this table disagrees with `styles/tokens.css`.

Enforced minimums: **4.5:1** for text, **3:1** for control boundaries, focus
rings and information-bearing graphics (WCAG 2.2 AA, criteria 1.4.3 and 1.4.11).
Pairs marked _decorative_ carry no information and have no minimum; they are
listed so that the decision is explicit.

<!-- contrast-table:start -->

| Pair                                                        | Where it is used                                                  | Light             | Dark              | Minimum |
| ----------------------------------------------------------- | ----------------------------------------------------------------- | ----------------- | ----------------- | ------- |
| `text-on-bg`<br>`#2f2a24` on `#e6d9c3`                      | Body copy                                                         | 10.20             | 12.03             | 4.5:1   |
| `text-muted-on-bg`<br>`#5e5548` on `#e6d9c3`                | Secondary copy, captions, metadata                                | 5.26              | 7.44              | 4.5:1   |
| `text-on-surface`<br>`#2f2a24` on `#efe5d2`                 | Body copy                                                         | 11.38             | 10.67             | 4.5:1   |
| `text-muted-on-surface`<br>`#5e5548` on `#efe5d2`           | Secondary copy, captions, metadata                                | 5.86              | 6.60              | 4.5:1   |
| `text-on-surface-raised`<br>`#2f2a24` on `#f6efdf`          | Body copy                                                         | 12.41             | 9.35              | 4.5:1   |
| `text-muted-on-surface-raised`<br>`#5e5548` on `#f6efdf`    | Secondary copy, captions, metadata                                | 6.39              | 5.78              | 4.5:1   |
| `text-on-sage-subtle`<br>`#2f2a24` on `#d9dfc6`             | Chips, table heads, inline code, soft buttons, highlights         | 10.37             | 8.01              | 4.5:1   |
| `text-muted-on-sage-subtle`<br>`#5e5548` on `#d9dfc6`       | Secondary copy inside chips and highlights                        | 5.34              | 4.95              | 4.5:1   |
| `text-on-clay-subtle`<br>`#2f2a24` on `#ecd6c4`             | Chips, table heads, inline code, soft buttons, highlights         | 10.14             | 8.46              | 4.5:1   |
| `text-muted-on-clay-subtle`<br>`#5e5548` on `#ecd6c4`       | Secondary copy inside chips and highlights                        | 5.22              | 5.23              | 4.5:1   |
| `text-on-info-subtle`<br>`#2f2a24` on `#d8e0e4`             | Callout body copy                                                 | 10.63             | 8.90              | 4.5:1   |
| `text-muted-on-info-subtle`<br>`#5e5548` on `#d8e0e4`       | Callout secondary copy                                            | 5.47              | 5.50              | 4.5:1   |
| `text-on-success-subtle`<br>`#2f2a24` on `#dce6cf`          | Callout body copy                                                 | 11.01             | 8.41              | 4.5:1   |
| `text-muted-on-success-subtle`<br>`#5e5548` on `#dce6cf`    | Callout secondary copy                                            | 5.67              | 5.20              | 4.5:1   |
| `text-on-warning-subtle`<br>`#2f2a24` on `#f0dfb6`          | Callout body copy                                                 | 10.79             | 8.55              | 4.5:1   |
| `text-muted-on-warning-subtle`<br>`#5e5548` on `#f0dfb6`    | Callout secondary copy                                            | 5.55              | 5.29              | 4.5:1   |
| `text-on-danger-subtle`<br>`#2f2a24` on `#f0d3ca`           | Callout body copy                                                 | 10.07             | 9.16              | 4.5:1   |
| `text-muted-on-danger-subtle`<br>`#5e5548` on `#f0d3ca`     | Callout secondary copy                                            | 5.19              | 5.67              | 4.5:1   |
| `sage-ink-on-bg`<br>`#4f6043` on `#e6d9c3`                  | Links and sage-coloured text                                      | 4.88              | 8.68              | 4.5:1   |
| `sage-ink-on-surface`<br>`#4f6043` on `#efe5d2`             | Links and sage-coloured text                                      | 5.45              | 7.70              | 4.5:1   |
| `sage-ink-on-surface-raised`<br>`#4f6043` on `#f6efdf`      | Links and sage-coloured text                                      | 5.94              | 6.74              | 4.5:1   |
| `sage-ink-on-sage-subtle`<br>`#4f6043` on `#d9dfc6`         | Links and sage-coloured text                                      | 4.96              | 5.78              | 4.5:1   |
| `clay-ink-on-bg`<br>`#7a4e36` on `#e6d9c3`                  | Accent text: dates, report fields, highlights                     | 5.08              | 8.62              | 4.5:1   |
| `clay-ink-on-surface`<br>`#7a4e36` on `#efe5d2`             | Accent text: dates, report fields, highlights                     | 5.66              | 7.64              | 4.5:1   |
| `clay-ink-on-surface-raised`<br>`#7a4e36` on `#f6efdf`      | Accent text: dates, report fields, highlights                     | 6.17              | 6.70              | 4.5:1   |
| `clay-ink-on-clay-subtle`<br>`#7a4e36` on `#ecd6c4`         | Accent text: dates, report fields, highlights                     | 5.04              | 6.06              | 4.5:1   |
| `info-on-surface`<br>`#465a6b` on `#efe5d2`                 | Callout title on a card                                           | 5.73              | 7.39              | 4.5:1   |
| `info-on-info-subtle`<br>`#465a6b` on `#d8e0e4`             | Callout title and icon on its own fill                            | 5.35              | 6.17              | 4.5:1   |
| `success-on-surface`<br>`#44633a` on `#efe5d2`              | Callout title on a card                                           | 5.44              | 7.59              | 4.5:1   |
| `success-on-success-subtle`<br>`#44633a` on `#dce6cf`       | Callout title and icon on its own fill                            | 5.26              | 5.98              | 4.5:1   |
| `warning-on-surface`<br>`#75521a` on `#efe5d2`              | Callout title on a card                                           | 5.64              | 7.72              | 4.5:1   |
| `warning-on-warning-subtle`<br>`#75521a` on `#f0dfb6`       | Callout title and icon on its own fill                            | 5.35              | 6.19              | 4.5:1   |
| `danger-on-surface`<br>`#943f35` on `#efe5d2`               | Callout title on a card                                           | 5.56              | 6.40              | 4.5:1   |
| `danger-on-danger-subtle`<br>`#943f35` on `#f0d3ca`         | Callout title and icon on its own fill                            | 4.92              | 5.50              | 4.5:1   |
| `on-sage-ink-on-sage-ink`<br>`#f6efdf` on `#4f6043`         | Primary button label                                              | 5.94              | 8.26              | 4.5:1   |
| `on-sage-ink-on-sage-ink-hover`<br>`#f6efdf` on `#58694b`   | Primary button label                                              | 5.18              | 9.48              | 4.5:1   |
| `on-sage-ink-on-sage-ink-pressed`<br>`#f6efdf` on `#43523a` | Primary button label                                              | 7.31              | 6.81              | 4.5:1   |
| `text-under-cursor-light`<br>`#2f2a24` on `#eaddc6`         | Copy with the ambient cursor light underneath                     | 10.60             | 10.07             | 4.5:1   |
| `text-muted-under-cursor-light`<br>`#5e5548` on `#eaddc6`   | Copy with the ambient cursor light underneath                     | 5.46              | 6.23              | 4.5:1   |
| `border-strong-on-bg`<br>`#81745c` on `#e6d9c3`             | Form control edge                                                 | 3.29              | 4.18              | 3.0:1   |
| `border-strong-on-surface`<br>`#81745c` on `#efe5d2`        | Form control edge                                                 | 3.67              | 3.71              | 3.0:1   |
| `border-strong-on-surface-raised`<br>`#81745c` on `#f6efdf` | Form control edge                                                 | 4.00              | 3.25              | 3.0:1   |
| `focus-ring-on-bg`<br>`#4f6043` on `#e6d9c3`                | Focus ring                                                        | 4.88              | 8.68              | 3.0:1   |
| `focus-ring-on-surface`<br>`#4f6043` on `#efe5d2`           | Focus ring                                                        | 5.45              | 7.70              | 3.0:1   |
| `focus-ring-on-surface-raised`<br>`#4f6043` on `#f6efdf`    | Focus ring                                                        | 5.94              | 6.74              | 3.0:1   |
| `focus-ring-on-sage-subtle`<br>`#4f6043` on `#d9dfc6`       | Focus ring                                                        | 4.96              | 5.78              | 3.0:1   |
| `focus-ring-on-clay-subtle`<br>`#4f6043` on `#ecd6c4`       | Focus ring                                                        | 4.85              | 6.10              | 3.0:1   |
| `confidence-bar-fill-on-track`<br>`#4f6043` on `#d9dfc6`    | Confidence bar fill against its track                             | 4.96              | 5.78              | 3.0:1   |
| `accent-marker-on-highlight`<br>`#7a4e36` on `#ecd6c4`      | Accent marker against its highlight                               | 5.04              | 6.06              | 3.0:1   |
| `border-on-bg`<br>`#cbbba1` on `#e6d9c3`                    | Decorative card and divider borders                               | 1.35 (decorative) | 1.55 (decorative) | —       |
| `border-on-surface`<br>`#cbbba1` on `#efe5d2`               | Decorative card and divider borders                               | 1.51 (decorative) | 1.37 (decorative) | —       |
| `sage-on-bg`<br>`#7a8b6a` on `#e6d9c3`                      | Decorative fills only; never carries or is information on its own | 2.63 (decorative) | 6.68 (decorative) | —       |
| `clay-on-bg`<br>`#b8836a` on `#e6d9c3`                      | Decorative accent strokes only; never text (2.3:1 on sand)        | 2.32 (decorative) | 6.79 (decorative) | —       |

<!-- contrast-table:end -->

## 9. What the tests enforce

| Guarantee                                                                 | Test                                            |
| ------------------------------------------------------------------------- | ----------------------------------------------- |
| Every enforced pair meets AA in both themes, with a ≥ 0.25 margin         | `tests/unit/design/contrast.test.ts`            |
| This document's table matches the tokens                                  | `tests/unit/design/contrast.test.ts`            |
| The no-JavaScript dark fallback equals the real dark theme                | `tests/unit/design/tokens.test.ts`              |
| The brief's nine core values are unchanged                                | `tests/unit/design/tokens.test.ts`              |
| Type steps are continuous, never cross, and body stays 16–18px            | `tests/unit/design/type-scale.test.ts`          |
| No colour literal outside `tokens.css`; no Tailwind default-palette class | `tests/unit/design/no-hardcoded-colors.test.ts` |
