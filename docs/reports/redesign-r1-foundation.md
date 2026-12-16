# R1 verification report

R1 builds the design foundation for the [v2 plan](../../PLAN-V2.md). The
[visual review](../../VISUAL-REVIEW.md) records the gallery, avatar, palette, icon
and component iterations. The [design reference](../../DESIGN.md) contains the
palette and generated contrast table.

## Checklist

- [x] Add Ember, blush and honey tokens to the light and dark palettes.
- [x] Replace the pale sage interaction tint and verify the existing contrast margin.
- [x] Trace the original avatar into a transparent SVG with independent ink, face,
      eyes, pupils, blush, stripe and body layers.
- [x] Produce favicon PNGs, Apple touch icon, a default share image and two paper grain tiles.
- [x] Use original icons on a shared 24 px grid with rounded 1.75 px strokes.
- [x] Build the component gallery with palette, avatar, controls, dialogs and feedback.
- [x] Complete the screenshot matrix and final visual inspection.
- [x] Complete verification and record evidence.

## Asset fidelity

The source is `public/brand/k4os-avatar-source.png`, kept byte-for-byte from the
owner's attachment. The trace follows its original uneven paths. It uses flat
color samples for the marker and other colored regions. The SVG has transparent
surroundings and closes the white interior where the source uses its white
background. On a 2048 px raster aligned to the source, mask intersection over
union measured 98.47% for marker ink, 98.53% for red pupils and 98.19% for blush.
This measures contour fidelity. It allows for the vector's flat fills and new
anti-aliasing at the source edges.

`node --import tsx scripts/render-brand.tsx --check` verifies the generated
assets against the layered component. The source includes an idle and a static
blink pose. Timed ambient motion belongs to R5.

## Checks

| Check                                      | Evidence                                                                                                                                                                                                                                                                               |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source and unit tests                      | Type generation, TypeScript, lint, formatter and 128 unit tests passed. The TypeScript project excludes generated browser evidence directories, while the tests under `tests/` still typecheck.                                                                                        |
| Contrast and color rules                   | 50 enforced pairs in each theme passed WCAG AA and the existing 0.25 safety margin. The former pale sage literals and token are absent from runtime styles and components.                                                                                                             |
| Visual matrix                              | 16 gallery and 56 section, state and Home captures. See the [contact sheet](redesign-r1-gallery.webp) and [visual review](../../VISUAL-REVIEW.md).                                                                                                                                     |
| Production browser and axe                 | The full Chromium, Firefox and WebKit run passed 232 cases and recorded 34 capability skips. The remaining WebKit axe case passed on a focused rerun after the fixture recognized WebKit’s cancellation message. Its deliberate console-error control also passed.                     |
| Public database integration                | 10 cases passed on a fresh production build, including keyboard navigation in the reading outline, accessibility, and the public data boundary.                                                                                                                                        |
| Admin                                      | 27 cases passed across Chromium, Firefox and WebKit.                                                                                                                                                                                                                                   |
| Dependency audit                           | No known vulnerabilities reported.                                                                                                                                                                                                                                                     |
| Production motion                          | 67 passed across the three engines, with two capability skips for the Chromium frame probe.                                                                                                                                                                                            |
| Development gallery                        | 4 passed. Light and dark axe, keyboard dialog focus and return, tooltip dismissal, interactive specimens, noindex and all generated asset responses.                                                                                                                                   |
| Development motion                         | 2 passed. All four clock states render, and the adaptive scene reduces animation load when frames slow down.                                                                                                                                                                           |
| Generated assets                           | `node --import tsx scripts/render-brand.tsx --check` passed. The standalone SVG is about 9 KiB gzipped. All seven assets returned HTTP 200 with the expected media types on the production build. The document rendered light and dark theme-color tags and Open Graph image metadata. |
| Database drift, seed, policies and storage | Policy and type artifacts matched. Seed replay and the five-role matrix for 11 seeded content tables and three buckets passed.                                                                                                                                                         |
| Backup restore                             | A disposable local Supabase instance recovered all 12 fixture tables and both storage assets with matching MIME types and file bytes.                                                                                                                                                  |

## Active navigation contrast

The browser audit found 4.34:1 contrast for the section number on the active
Ember navigation row. The number now inherits the row's foreground, which
uses the checked Ember text and wash pair at 5.31:1 in light mode and 5.40:1 in dark mode.

## Frame timing

The first grain implementation used a document-sized mask. The frame probe on a
1440 px animated viewport missed its 85-frame threshold. The final implementation
uses two pre-rendered grain tiles on a viewport-sized compositor layer. The
Playwright trace was also capturing screenshots during the timing window.
With that recorder off, the exact original assertions passed twice. The test
continues to attach the measured JSON and retains failure screenshots.

The final Chromium probe recorded 99 and 99 frames at 390 px with motion off and
on, and 100 and 100 frames at 1440 px. All four cases had a 16.7 ms median,
zero slow frames and zero animation-related layout shift.

## Follow-up regression checks

WebKit reported a cancelled grain-image request during an axe test that switched
themes. The browser fixture now recognizes WebKit’s cancellation status alongside
Chromium’s. HTTP errors and console errors still fail the suite.

The public integration trace showed that keyboard activation updated the article
fragment while the reading outline remained on the previous section. The outline
now completes recognized heading-fragment navigation before measuring the active
section. The integration test checks both the fragment and the active link.

## Reproduce the preview

Run `pnpm dev` and open `/design`. To capture the matrix, run
`node tests/support/capture-design.mjs http://127.0.0.1:3000/design` while the server is
running. The gallery and capture are development tools. The sharing image and favicon
are served by the app's metadata routes.
