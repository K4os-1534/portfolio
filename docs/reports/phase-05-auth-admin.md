# Phase 5 · Authentication and administration

Verified locally on December 10, 2026.

The admin panel provides a dashboard, record editors, certificate ordering, campaign relationships, staged CV versions, a read-only audit log and a ZIP backup. The configured entry point requires an Auth session for the sole allowlisted user. Pages and handlers require MFA for administrative work. PostgreSQL and Storage policies also check AAL2 and the active Auth session row.

The browser keeps an encrypted HttpOnly cookie for at most one hour or until the access token expires. The server checks the exact configured Origin before accepting a mutation. Password attempts are tracked by a keyed email identifier and a global limit. The interface uses a manual TOTP setup key and six-digit verification.

## Verification results

- All 27 admin browser tests passed in Chromium, Firefox and WebKit. The suite used real local
  Supabase Auth, PostgREST and Storage services.
- All nine public-site tests passed against the seeded Supabase database.
- The public production regression suite passed 230 tests across Chromium, Firefox and WebKit,
  with 34 existing browser-specific skips. The missing-image regression verified HTTP 404.
- Both development gallery tests passed, covering light and dark themes.
- The admin ZIP restored 12 tables into an empty migrated database. Both restored Storage objects
  matched their exported MIME types and bytes.
- A clean seeded reset applied all six migrations. The database role matrix, seed replay, type
  generation and policy checks passed.
- TypeScript, ESLint, Prettier and all 107 unit tests passed. The high-severity dependency audit
  reported no known vulnerabilities.

## Checklist evidence

| Requirement                      | Evidence                                                                                                                                                                                                                                                                                                                                                        |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Protected routes and role checks | The browser suite enumerates 13 admin screens, verifies unauthenticated redirects, rejects a signed-in non-allowlisted account, and checks the no-MFA redirect. The API and direct PostgREST checks reject writes at AAL1.                                                                                                                                      |
| MFA                              | A browser enrolled a real Supabase TOTP factor, rejected a wrong code, verified a correct code and refused verification replay after elevation.                                                                                                                                                                                                                 |
| Rate limit                       | Five wrong attempts hit the per-identifier threshold. The next request returned 429 with the generic login message. The local clock-window fixture expired the counters and verified that attempts resumed.                                                                                                                                                     |
| CSRF                             | Login, record writes, confirmation actions, uploads, backup and logout refused requests with absent or foreign Origin headers.                                                                                                                                                                                                                                  |
| Expiry and global logout         | Session unit tests verify tamper detection and expiry. Local Auth integration expires another session, verifies rejection, then checks that global logout revokes the second browser's session.                                                                                                                                                                 |
| Upload validation                | The suite rejected malformed and mismatched media, scripted SVG and oversized input. The server ignored the caller-supplied filename and assigned a UUID path. It verified that JPEG EXIF and PDF author metadata were removed, private media stayed private, and only a selected CV version became public. A unit test checks rejection of active PDF content. |
| Editors and form states          | Zod validation returns field errors. The UI exposes progress and success status, draft autosave, live Markdown preview, unsaved-change warnings and a confirmation step for deletion. The suite exercises the native form controls and checks labels and announcements with axe.                                                                                |
| Audit                            | Each content editor produced insert, update and delete entries with the Auth actor and the applicable before and after summaries. Storage mutations and CV publication also use database triggers.                                                                                                                                                              |
| Backup                           | The export packages 12 content tables and files from the three portfolio buckets. The restore utility uses a service-only database transaction and checks that the target tables are empty.                                                                                                                                                                     |
| CRUD and keyboard                | End-to-end requests create, edit and delete every content entity. Browser checks exercise authentication, draft editing, preview, autosave, deletion confirmation and keyboard access to each admin screen. Certificate reordering has keyboard buttons as well as drag-and-drop.                                                                               |

## Reproduction and scope

Use the admin setup and restore instructions on the dedicated local Supabase stack. Run `pnpm check`, `pnpm db:check`, `pnpm test:db`, `PHASE5_ALL_ENGINES=1 pnpm exec playwright test -c playwright.admin.config.ts`, `pnpm exec playwright test -c playwright.public-db.config.ts`, `pnpm test:e2e` and `pnpm exec playwright test -c playwright.gallery.config.ts`. Set `PHASE5_BACKUP_PROOF` to a local ZIP path during the admin run to capture an archive. The local restore check uses `tests/support/verify-backup-restore.ts` with that archive and an empty local target. [Admin setup and restore instructions](../../README.md#administration)

Keyboard and screen-reader notes from the browser checks include the first-focus skip link, labelled fields, validation messages referenced by their controls, the live preview landmark, and announced save and delete statuses. The confirmation dialog opens with Cancel focused and Escape returns focus to Delete record. Certificate movement can be activated with Enter. This run covered browser accessibility roles and keyboard focus. A dedicated screen-reader session, hosted account provisioning, hosted deployment and GitHub Actions remain unverified. Owner identity, Auth settings and audit history are provisioned or retained separately from the content and Storage backup.

The export supports up to 1,000 files and 64 MiB of Storage data. The round-trip used the local Next.js server and Supabase stack.

Session revocation was designed around Supabase's active session rows. [Supabase user sessions](https://supabase.com/docs/guides/auth/sessions)
