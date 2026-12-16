# R7 hardening and QA verification

Reviewed 16 December 2026 in the local redesign workspace. Browser and Lighthouse
checks used production Next.js over loopback HTTPS. Database tests used the
disposable Supabase stack.

## Changes

- Production responses send HSTS with preload-ready settings, referrer and
  permissions policies, framing and MIME protections, and same-origin opener,
  embedder and resource policies. The existing document CSP retains a fresh
  nonce and self-hosted resources.
- Home renders its portrait and wide room layers with the initial document.
  The interactive layers still use the motion preference, viewport and slow-frame
  controls.
- Public sections and detail cards have page-specific descriptions. Sample
  details keep their noindex setting. The sample and publication records
  remain documented in the [samples report](../../SAMPLES-REPORT.md).
- Lighthouse CI covers five public pages, Dependabot checks project dependencies
  and Actions, and the bundle check searches the built browser assets for three
  synthetic values intended only for the server.

## Defensive verification

The production suite verifies the actual headers and the changing CSP nonce.
WebKit reported a partial isolation configuration after COOP was added on its
own. The finished policy also requires CORP for embedded resources and the
browser test asserts cross-origin isolation. Portfolio media and scripts load
from the site itself. [MDN on embedder policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Embedder-Policy)
See the [security checklist](../../SECURITY-TESTING.md) for the authentication,
role, upload and privacy controls covered by the ordinary authorized flows.
The role matrix passed for 11 seeded tables and three Storage buckets. Schema
types, exported policy definitions and the seed matched. Gitleaks reported no
leaks in the scanned history or browser assets. The pnpm audit reported no known
vulnerabilities. The separate build-value scan passed on all 33 browser assets.
A synthetic positive control confirmed it reports an exposed value without
printing the value itself.

The security header scan for a deployed public origin remains a deployment
check. HSTS preload enrollment requires the deployed domain and its redirects
to be verified.

## Performance

The previous room fetch delayed Home’s largest paint. Lighthouse reported about
4 seconds LCP in the R5 mobile comparison. With the static art rendered as SVG
in the first response, the main heading becomes the largest paint on Home. The
scene asset check reports 35,670 compressed bytes for the standalone room
variants, avatar and grain, within the build’s 150 KB budget.

Lighthouse CI 0.17.0 with Lighthouse 13.8.0 and Chrome 159 passed its configured
median assertions over 15 mobile runs. The raw JSON is under `.lighthouseci/`
and the workflow publishes it as a CI artifact.

| Page        | Performance |    LCP |     CLS | Accessibility | Best practices | SEO |
| ----------- | ----------: | -----: | ------: | ------------: | -------------: | --: |
| Home        |          99 | 1.39 s | 0.00059 |           100 |            100 | 100 |
| Work        |         100 | 1.25 s |       0 |           100 |            100 | 100 |
| About       |          96 | 1.29 s | 0.00041 |           100 |            100 | 100 |
| Credentials |         100 | 1.05 s | 0.01432 |           100 |            100 | 100 |
| Writeups    |          97 | 1.21 s | 0.00013 |           100 |            100 | 100 |

The subsequent desktop-only change isolates the static SVG layers when motion
is active. In the eight-window Chromium frame retest, the slowest cases had
six frames above 25 ms out of 94 (6.4%). Geometry stayed fixed, with zero
long tasks or layout shift in the measurement windows.

The local data is simulated. Lighthouse measures navigation LCP and CLS and
reports TBT for the loading phase. A separate six-interaction Chromium mobile
probe recorded a maximum duration of 56 ms under idle load and 240 ms during
parallel browser runs. The field INP target requires real visitor
interaction data. [Google’s Web Vitals measurement guide](https://web.dev/articles/vitals#lab_tools_to_measure_core_web_vitals)

## Visual, accessibility and print evidence

Reviewed 176 production captures at 390, 768, 1440 and 1920 px in both themes
and both motion settings. Five development gallery tests passed. The link crawl
found 10 distinct local targets and three external destinations in the sample
pages. All returned HTTP 200, as did the separately checked Jekyll blog home.
The keyboard flows cover focus order, dialog focus containment and focus return.
The Contact accessibility tree exposes its name, close button and labeled links.

Branded Chrome 159 and Edge 159 passed seven routes, Contact, theme switching
and the print visibility smoke test. Linux WebKit with an emulated iPhone 15
viewport passed 10 landscape routes and Contact. Native macOS and iOS Safari
and a spoken screen-reader pass remain unverified.

Printed Credentials in both themes. Each revised PDF is one A4 page, with
identical extracted text and white sampled margins. The header, filters,
illustration and footer are hidden. The bundled CV was checked separately as
an alias-only sample. [Print comparison](redesign-r7-print.webp)

## Regression runs

- Type checking, lint, formatting and 132 unit tests passed. The standalone
  room export check matched the tracked artwork.
- The public suite covered 227 passing cases across Chromium (87), Firefox
  (70) and WebKit (70), with 34 configured skips. Chromium and Firefox finished
  their full runs before the embedder and print refinements. A focused rerun
  passed those checks in both engines. WebKit passed its full suite again on
  the final build.
- All 10 live Supabase public tests and 33 admin tests passed on the final
  build. Chromium, Firefox and WebKit each ran 11 admin cases covering MFA,
  session revocation, role checks, uploads, and record changes.
- Branded-browser results are recorded separately from the Playwright engine
  matrix. The 176 captures preceded the desktop compositor refinement, which
  was checked separately by the final room and motion tests.

See the [R7 checklist](../../PLAN-V2.md#r7-checklist).
