# Phase 7 · Animation and reduced motion

Verified locally on December 10, 2026.

The homepage has an original painted sky with four local-time palettes,
parallax clouds, dappled rays, drifting petals and a star layer at night.
The shared particle pool draws fireflies and rain only in dark theme.
The avatar breathes, steam rises from the cup, and the footer cat breathes
beneath a small drifting “zzz”. A separately drawn avatar blink layer can
be supplied through the existing avatar frame.

Public sections and cards use short one-shot Motion reveals after hydration.
Hover lift, hand-drawn underlines and a fine-pointer cursor light respond
to interaction. Only Download Full Dossier and Establish Contact have
sparkles. The opening title is an independent SVG overlay with no layout
space or pointer events.

## Checklist evidence

| Requirement                 | Evidence                                                                                                                                                                                                                                                         |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| On, off and reduced motion  | The public shell uses the stored animation preference and the system setting by default. Playwright exercises the preference across eight widths from 320px through 1920px, in light and dark.                                                                   |
| Visibility and mobile work  | Browser checks observe the sky, clouds, rays, avatar, steam and cat entering and leaving the viewport. Visibility events exercise pause and resume, including the canvas and cursor loop. Compact viewports simplify the sky and cap the particle pool at eight. |
| Title and content           | The browser checks the once-per-session title, reduced-motion skip and pointer transparency. With JavaScript disabled, the full dossier and static sky are still present.                                                                                        |
| Frame timing and layout     | The Chromium probe compares 390px and 1440px dark scenes with motion enabled and reduced. It records frame intervals, long tasks, layout-shift entries, section geometry and LCP. Particle drawing is paced separately from the page frame loop.                 |
| Time of day and degradation | Unit fixtures cover both sides of all four clock boundaries. The development suite opens all four overrides and forces sustained slow frames to verify the smaller particle pool and its debug log.                                                              |
| Pointer and scroll effects  | The browser checks one-shot reveals, hover lift, the underline, the desktop cursor light and the two sparkle controls.                                                                                                                                           |

The initial timing runs found additional slow frames during the desktop dark scene.
Clouds, rays and stars now have separate layers so their animation leaves the
landscape itself static. The canvas caps its bitmap at 600 by 120 pixels,
redraws at about 30 fps and only updates parallax when its offset changes.
The runtime drops cadence and particle count further when frame misses persist.
Early layout shifts also occurred with motion reduced. The probe separates startup
from the measured motion window and checks section geometry directly.

The development suite initially recorded a hydration mismatch when the public
wrapper applied visibility attributes to child elements before React hydrated
them. Each effect now registers its own element through a ref callback. The dev
test checks for hydration errors while exercising all four palettes.

Axe also sampled the original reveal while its labels were dimmed and found
insufficient contrast. The reveal now keeps opacity at 99% or above. Its
short upward motion and blur-to-sharp transition remain visible. A regression
test freezes the opening frame and checks contrast in all three browser engines.

## Recorded timing

| Viewport | Motion | Particles | Frames | Median frame | Frames over 25 ms | LCP    |
| -------- | ------ | --------- | ------ | ------------ | ----------------- | ------ |
| 390px    | Off    | 0         | 100    | 16.7 ms      | 0                 | 120 ms |
| 390px    | On     | 8         | 99     | 16.7 ms      | 0                 | 92 ms  |
| 1440px   | Off    | 0         | 100    | 16.7 ms      | 0                 | 296 ms |
| 1440px   | On     | 17        | 94     | 16.7 ms      | 5                 | 112 ms |

Each 1.65-second dark-theme window stayed below the 12% slow-frame budget.
The longest frame with motion on was 33.4 ms. All four windows recorded zero
long tasks and zero layout shift after startup, with unchanged section geometry.
The title overlay never became an LCP candidate.

## Regression results

- The motion matrix passed 67 tests across Chromium, Firefox and WebKit. The
  two timing probes outside Chromium were skipped because those engines lack
  the full set of paint, layout-shift and long-task measurements used here.
- Both development tests passed. TypeScript, ESLint, Prettier and 126 unit
  tests passed. The dependency audit reported no known vulnerabilities.
- The full public regression run passed 232 tests with 34 existing skips.
  WebKit missed the flash injected by one test control because the injection
  coincided with hydration. With the injection moved past hydration, the
  updated control passed all 12 repeats across the three browser engines.
- The ten public Supabase browser tests passed, as did the database role
  matrix, seed replay, generated schema checks and both gallery tests.
- All 27 admin regressions passed. A fresh backup restored 12 tables and
  both Storage files, with matching bytes.

## Reproduction and scope

Run `pnpm check`, `pnpm exec playwright test -c playwright.motion.config.ts`
and `pnpm exec playwright test -c playwright.motion-dev.config.ts`. The motion
suite attaches the timings as `frame-budget.json` and captures Chromium
screenshots in `test-results/motion/frames/`. [Motion and illustration setup](../../README.md#motion-and-illustration)

The frame timings use the local headless Chromium lab with an emulated mobile
viewport. Physical phone and tablet timings remain unverified. Off-screen
checks use real page scrolling, and tab checks exercise the visibility-change
handler with a deterministic browser fixture. No-script visitors get a still
morning palette.
