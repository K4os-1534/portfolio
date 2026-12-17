# Portfolio security verification

R7 checks ran against the production build over loopback HTTPS and the
disposable local Supabase database. Consult the
[R7 verification report](docs/reports/redesign-r7-hardening.md) for the test
results and environment.

| Control                               | Verification                                                                                                                                                                                                                                                                        |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Response headers                      | The production suite checks a successful page, compatibility redirect, retired feed, CV download and missing route. It checks that the document CSP nonce matches the script and stylesheet tags and changes on the next load.                                                      |
| Authentication and session boundaries | The admin suite covers sign-in, the allowlist, password and TOTP verification, expiry, global sign-out and access at AAL1 before MFA.                                                                                                                                               |
| Record and Storage access             | The SQL and Storage suites cover anonymous visitors, ordinary authenticated users, the allowlisted account at AAL1 and AAL2, and the service role. Public data and media routes check publication status, and the editor checks the current row version before updates and deletes. |
| Mutation origin and throttling        | The admin suite checks the configured Origin for mutations and the login rate-limit window. The Contact endpoint is read-only.                                                                                                                                                      |
| Upload and CV privacy                 | The admin suite checks file types and sizes, image metadata removal, private staging, CV version selection, and the published PDF’s bytes. Public CV serving verifies its type, limit and checksum.                                                                                 |
| Rendering and contact                 | Use the ordinary Blog and Contact workflows. Blog cards link to the owner’s external blog. React renders catalog copy as text. Contact uses public fragments and builds the mail link on request.                                                                                   |
| Secrets and dependencies              | The workflow runs redacted Gitleaks scans of Git history and browser assets. A build with three synthetic environment values checks that only the server can access them. The package audit runs with the lockfile.                                                                 |

Run the local source checks with `pnpm check` and `pnpm audit`. Start the
seeded disposable Supabase stack and run `pnpm test:db`, `pnpm db:check`,
and the public and admin Playwright configs documented in the
[README](README.md). Run `pnpm test:e2e` for HTTPS and CSP coverage.

An external header scan requires a deployed public origin. When a deployment
is available, check the public URL in [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory)
and compare its headers with the local evidence. HSTS is configured to meet
the header prerequisites for preload. Domain enrollment is managed separately.
