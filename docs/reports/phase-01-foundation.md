# Phase 1 foundation verification

Reviewed December 9, 2026. The foundation includes the public layout, responsive navigation,
theme and animation preferences, local fonts, design tokens, component gallery, 404 page and
per-request CSP. The homepage is the Phase 1 component scaffold.

## WebKit regression

On the original production build, the light 1440px test reached its layout assertions and failed
during viewport capture. Playwright 1.65.2 inserts a temporary inline stylesheet to synchronize
WebKit animations even for a viewport screenshot. WebKit reported the CSP violation and the
console fixture correctly failed the test. The same case passed after switching to a compositor
frame. Browser-specific artifact directories also prevent one engine from overwriting another's
evidence.

The saved 404 trace recorded unused font preload warnings. That warning was intermittent and
did not recur in the focused baseline. The shared layout now lets CSS request the fonts each
route uses. The homepage network and computed-font checks still cover local font delivery.

## Evidence

The fresh production run completed in 2.6 minutes with **160 passed, 2 skipped, 0 unexpected
failures**. The skips are the Chromium-specific failed-resource console control on Firefox and
WebKit. The intentional console-error control produced its expected failure in all three engines.
A separate development-server run passed **2 of 2** gallery checks.

| Check                                  | Result                                                                                                                                                                                                                                                           |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Production build and route types       | Next.js 16.5 built the public homepage, 404 and robots route. The production gallery URL returned 404 and robots.txt disallowed it.                                                                                                                              |
| Strict TypeScript, ESLint and Prettier | `pnpm check` passed all three checks and all 98 unit tests.                                                                                                                                                                                                      |
| Contrast and token guards              | `pnpm design:contrast` passed 98 pairs in both themes. The lowest UI border ratios were 3.29 light and 3.25 dark. Unit tests verify the table in DESIGN.md, generated tokens and the source color guard.                                                         |
| Theme and animations                   | Browser checks covered first painted background, persistence, OS changes, cross-tab updates and reduced motion.                                                                                                                                                  |
| Navigation and responsive layout       | Eight viewport widths from 320 through 1920px in light and dark. The suite checks overflow, heading visibility, colors, sidebar behavior, menu and tap targets. Separate captures are under `test-results/screenshots/<engine>/`.                                |
| Keyboard walkthrough                   | At 390px, Tab reached Skip, the brand and Menu. Enter opened the sheet with focus on Close. Tab reached Executive Summary, Shift+Tab returned to Close, and Escape restored focus to Menu. The browser suite also exercised the skip link and focus containment. |
| Accessibility                          | Production axe coverage includes the homepage and 404 in both themes, the open menu and a focused/hovered button. The separate development suite passed both gallery scans.                                                                                      |
| Git hooks                              | A disposable repo used this project's Husky hooks, lint-staged and commitlint configs. A staged Markdown commit with message `invalid` was rejected by commit-msg. The same staged file committed with `test(hooks): Verify foundation`.                         |
| CI and audit                           | Parsed the Actions workflow and Lighthouse configuration locally. Jobs use the built-in checkout token and require no project secrets. Local `pnpm audit` reported no known vulnerabilities.                                                                     |

## Reproduction

Run `pnpm check`, `pnpm design:contrast`, `pnpm exec playwright install --with-deps`,
`pnpm test:e2e --workers=2` and `pnpm exec playwright test -c playwright.gallery.config.ts`.
The browser suites start their own servers. The production suite needs local HTTPS ports 3100
and 3101, and the development gallery uses port 3102.

CI uses Ubuntu 24.04. This workstation runs Ubuntu 26.04 and its WebKit binary needs
`libavif.so.16` and companion libraries from the existing user cache. For this verification,
a test-only copy of the browser launcher under `/tmp/k4os-browsers` points its library directory
at those cached libraries. Set `PLAYWRIGHT_BROWSERS_PATH=/tmp/k4os-browsers` to repeat the run
here while that directory exists.

GitHub Actions, its Lighthouse scores and its secret-scan jobs have no hosted run yet. This
repository has no configured remote. Browser coverage used Playwright's three engines on Linux.
