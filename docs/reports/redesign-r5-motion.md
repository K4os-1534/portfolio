# R5 verification · Motion

December 15, 2026

The golden-hour room uses one visibility-aware wind clock. A gust starts every
8–20 seconds of visible animation time and bends the sakura branch, nudges the
steam to one side, and nudges both petal layers together. The room has 12 moving
petals on desktop and five on mobile. Secondary pages use a narrower field
along the margins to keep text and card controls clear.

The artwork still paints after the heading and actions. The room eases in over
600 ms. The avatar breathes with a 1.4% scale change and blinks using its traced
eye paths. Light shafts change their angle and opacity, dust drifts near the
window, and steam rises from the cup. Pointer parallax is limited to the room's
wide layout with a fine mouse pointer. The navigation underline draws in
quietly, cards lift on hover, and Download CV and Contact have the sparkle
interaction. Scroll reveals start from readable content and return it to its
natural position if interrupted.

The existing Animations switch reads the system preference by default and
remembers an explicit choice. The room and its moving artwork have a still
rendering for no-script visits. Hidden tabs and offscreen scenes pause the
clock and the ambient animations. Sustained slow frames reduce the petal budget
and turn off parallax. The visual review retained the dark room's warm light
and drifting petals as its nighttime details.

## Visual review

The 216 matrix screenshots cover Home, the public catalog and detail routes,
Contact, credentials and error states at four widths and in both themes and
motion modes. They include eight frames near the peak of a shared gust. The
same check recorded the playing, hidden, offscreen and reduced-motion states
of the arrival, petals, light, dust, steam, breathing and blink animations.
The [visual review](../../VISUAL-REVIEW.md#r5-motion) records the adjustments
to foreground petal contrast, the closed-eye pose and the composited layers.
Four follow-up captures verify the fixed-size parallax crop at 1440 and 1920
px in both themes.

## Verification

### Frame and asset budget

The production Chromium probe sampled eight 1.65-second windows with 390 px
mobile emulation and a 1440 px desktop viewport in both themes. The first
desktop probe identified dropped frames in the changing SVG light, dust and
steam. Those effects moved to separate layers for the final run.

| Viewport and theme | Reduced motion slow frames | Motion on slow frames | Median frame |
| ------------------ | -------------------------- | --------------------- | ------------ |
| 390 px light       | 0 / 100                    | 0 / 100               | 16.7 ms      |
| 390 px dark        | 0 / 100                    | 0 / 99                | 16.7 ms      |
| 1440 px light      | 0 / 100                    | 4 / 95                | 16.7 ms      |
| 1440 px dark       | 0 / 100                    | 7 / 92                | 16.7 ms      |

All runs stayed below the 12% budget for frames over 25 ms. The measured
windows recorded zero long tasks and zero layout shift. The hero, heading and
CTA kept the same geometry. The measurements use local Chromium and emulated viewports. Physical device
timings remain unverified. Frame data is in
`test-results/redesign-r5/parallax-retest/frame-budget.json`. The static room variants, avatar
and grain total 35,670 bytes gzipped. The two inline branch variants and steam
add about 1.7 KB gzipped. The scene stays below the 150 KB budget.

A supplemental native Chromium probe with the pointer held over the dark room
triggered the slow-frame fallback before the first gust. The final parallax
layers translate at a fixed size, and the fallback still clears the pointer
offset when headroom falls. The post-fallback sample recorded 99 frames with
zero frames over 25 ms, zero long tasks and zero layout shift. The local probe reached the fallback before it could capture a full-quality
gust and pointer offset together. Physical device performance remains
unverified.

### Lighthouse comparison

Lighthouse 12.8.2 ran three times against each sample-mode production build
over loopback HTTP with its default mobile simulation, before the last
fixed-size parallax refinement. The medians were:

| Build       | Performance |    LCP |     CLS | Accessibility | Best practices |  SEO |
| ----------- | ----------: | -----: | ------: | ------------: | -------------: | ---: |
| R4 baseline |        0.79 | 3.98 s | 0.00059 |          1.00 |           1.00 | 1.00 |
| R5 motion   |        0.77 | 3.99 s | 0.00059 |          1.00 |           1.00 | 1.00 |

The existing 0.95 performance target remains open in both builds. Lighthouse
identified the lazy portrait room background as the largest contentful paint
element. The comparable LCP and CLS, and the separate frame probe, distinguish
the page startup budget from the running motion effects. The page-wide
Lighthouse gate stays in R7. The six reports are under
`test-results/redesign-r5/`.

### Regression checks

- Production browser verification passed 224 cases across Chromium (86),
  Firefox (69) and WebKit (69), with 34 configured skips. The first Firefox
  run ended under concurrent browser load. A single-worker Firefox run
  passed. The initial WebKit run passed 61 cases. All eight remaining cases
  passed on a single-worker rerun after accessibility scan timeouts and
  intermittent navigation or interaction errors under load. A final focused
  run passed all 24 motion and room checks across the three engines after
  the fixed-size parallax refinement.

- `pnpm check` passed TypeScript, ESLint, formatting and all 132 unit tests.
  The room drift check passed. The brand renderer uses the complete static
  composition for its social preview and reproduces the approved image bytes.
- The development gallery passed all five checks. The isolated database
  passed generated type and policy drift checks, seed replay, and the API
  role matrix for 11 tables and three storage buckets.
- The isolated public and admin browser suites passed 10 and nine checks,
  respectively. The first admin run used the isolated API but left its SQL
  helper on the primary local container. The foreign-key constraint rejected
  the setup insert. The successful rerun explicitly targeted the isolated
  database for both API and SQL access.
