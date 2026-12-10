# R0 verification report

Baseline application is the Phase 7 commit `7a116fd`, tagged `pre-redesign`. The
`redesign-v2` branch contains the R0 preparation. The audit and plan are
[AUDIT.md](../../AUDIT.md) and [PLAN-V2.md](../../PLAN-V2.md).

## Checklist

- [x] Create the redesign branch and tag the original baseline.
- [x] Export and verify the local application database before destructive migrations.
- [x] Re-run the existing unit, browser, motion, admin and database suites.
- [x] Verify backup restoration against an empty local database.
- [x] Inventory routes, components, data, policies, tooling, tests and color usages.
- [x] Record the implementation sequence and decisions.
- [x] Preserve the supplied source image for R1.

## Verification results

| Check                                             | Result                                                                                                                                                                                     |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm check`                                      | Type generation, TypeScript, lint, formatting and 126 unit tests. The initial format pass flagged the owner-supplied brief. The formatter now preserves it, as it does the original brief. |
| `pnpm design:contrast`                            | 98 enforced pairs per theme passed.                                                                                                                                                        |
| `pnpm db:check`                                   | Policy and type generation matched committed artifacts. Seed replay preserved rows, timestamps and audit history.                                                                          |
| `pnpm test:db`                                    | SQL access and integrity passed. Anonymous, signed-in, AAL1 admin, AAL2 admin and service role passed storage/API checks across 11 seeded tables and three buckets.                        |
| Public database Playwright config                 | 10 passed, including the credential lightbox and published data.                                                                                                                           |
| Admin Playwright config                           | 27 passed across Chromium, Firefox and WebKit.                                                                                                                                             |
| Browser and axe Playwright suite                  | 233 passed across Chromium, Firefox and WebKit. Existing browser-capability conditions skipped 34 cases.                                                                                   |
| Production motion Playwright config               | 67 passed. Chromium-only instrumentation was skipped in Firefox and WebKit.                                                                                                                |
| Development motion and gallery Playwright configs | 2 motion and 2 gallery tests passed from an isolated checkout of the tag. The workspace's running dev server held the primary build lock.                                                  |
| Backup restoration                                | 12 tables and two Storage files matched the test archive, including file bytes and MIME, in an empty Supabase project on loopback port 55321. The existing local database stayed in place. |
| `pnpm audit`                                      | No known vulnerabilities reported at baseline.                                                                                                                                             |

The production build ran as part of the browser checks. Raw logs from this run are in
`/tmp/k4os-r0-baseline/`. Lighthouse and Gitleaks are separate CI gates carried into R7.

## Snapshot and avatar

The ignored archive at `archive/pre-redesign/` contains 17 table exports and a checksum
manifest. All exported JSON parsed successfully and every archived row count and checksum
matched. The snapshot covers the public content and audit tables, private application
tables, and the storage bucket and object catalogs. Auth users and stored objects were
empty when captured. Supabase-managed session tables are outside the application snapshot.

`public/brand/k4os-avatar-source.png` matches the owner's 2048 × 2048 PNG byte-for-byte.
It has no EXIF, XMP or IPTC metadata. Its SHA-256 is
`ac83a6afcd7ab465e8c9b7646da710187e0d00d9c44b815d39bd446f3eba066c`.
R1 will derive and visually check the layered trace.
