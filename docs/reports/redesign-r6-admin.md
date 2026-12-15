# R6 admin verification

Reviewed 15 December 2026 on the local redesign branch. The production build ran
over local HTTPS against an isolated seeded Supabase stack. A second stack with
seeding disabled was used for backup restore and migration reversal.

## Admin workflows

- **Writeups** creates, edits, deletes, publishes and unpublishes external cards.
  The public listing and editor use the same card component. The editor previews
  an approved public cover or the selected illustration. A private draft cover
  uses the illustration until a public copy is approved. Title and description
  have live 80- and 160-character counters. The editor validates HTTPS article
  URLs against the same host rules the save endpoint uses.
- Valid drafts autosave. Publishing and unpublishing are explicit saves.
  Changing records prompts before discarding edits, and browser navigation
  registers an unsaved-changes warning.
- Drag-and-drop and the keyboard-accessible Up and Down controls save the complete
  Writeups order. The transaction checks the list and each row version. A stale
  edit returns HTTP 409 and preserves the saved order. The Sort order field is
  available for manual editing, including catalogs over 1,000 rows.
- All eight content editors filter sample and owner records. The dashboard counts
  published records and drafts per editor and lists recent audit changes.
  **Hide all samples** unpublishes flagged rows in one transaction. It preserves
  records, media and relationships. A second request reports zero changes.
- Password and TOTP sign-in, session expiry and global sign-out, the allowlist,
  the audit log, CV versioning, backups, and project relationships remain available.

## Database and recovery

`pnpm test:db` passed the table and Storage matrix for anonymous visitors,
ordinary authenticated users, allowlisted AAL1 and AAL2 sessions, and the
service role. The browser suite checked revoked sessions and Origin mismatches.
Both new RPCs run with the caller's permissions and require the existing
MFA-aware administrator check. The SQL tests checked duplicate and stale
ordering inputs, publication flags and a repeat hide. `pnpm db:check` passed
with types, policies and seed in sync.

The local database advisor reported ten performance warnings for existing
overlapping public-read and admin policies. It reported no security findings
in that run.

The v2 backup round trip restored 11 content tables and two Storage files on the
empty stack. The verifier matched every table row and both files byte for byte.
The [R6 down script](../../supabase/rollback/20261215175413_admin_workflows_access.sql)
removed both RPCs and the
[forward migration](../../supabase/migrations/20261215175413_admin_workflows_access.sql)
recreated them on the restore copy. Roll back the app and database change
together. The down script preserves user changes to content. Use a pre-action
backup to recover earlier publication flags or card ordering.

## Test and visual evidence

- `pnpm check` passed type generation, type checking, lint, formatting and 132 unit tests.
- The production admin browser suite passed 33 cases, 11 each in Chromium,
  Firefox and WebKit. The suite ran axe on all 12 signed-in screens, exercised
  the draft and reorder controls, and verified the dashboard after a simulated
  API failure and successful retry. The public Writeups page still displayed
  the owner fixture after hide-all.
- The live Supabase public suite passed 10 cases, including the Writeups clamp,
  sample label, exact outbound URL and unpublishing. The suite also checked
  public Contact, Home stats, credential filtering and lightbox accessibility.
- The production public browser and accessibility suite passed 224 cases
  across Chromium (86), Firefox (69) and WebKit (69), with 34 configured
  skips. The expected console-error control fired in each engine.
- `pnpm audit` reported no known vulnerabilities. R6 adds no dependencies.
- Reviewed 272 final captures across 390, 768, 1440 and 1920 px in light and dark
  with both system motion settings. The dashboard count cards take less vertical
  space on mobile, and the CV empty state uses the same layout as the editor
  empty state.

The [dashboard contact sheet](redesign-r6-dashboard.webp) and
[editor contact sheet](redesign-r6-editor.webp) show representative captures.

See the [R6 checklist](../../PLAN-V2.md#r6-checklist) and
[visual review](../../VISUAL-REVIEW.md#r6-admin).
