# Phase 3 · Supabase database and permissions

Verified locally on December 10, 2026 with Supabase CLI 3.5.0 and PostgreSQL 17.
The local stack ran Auth, PostgREST and Storage with loopback-only host bindings.

## Schema and access

Two migrations create the content model, relationships, audit log, admin allowlist, rate limiter,
RLS and Storage buckets. Content rows are private by default. A public post also needs a published
or scheduled status and a publication time that has arrived. Campaign relationships are visible
when both endpoints are visible. Deleting a post clears its optional CTF writeup reference and
removes campaign links to that post. Deleting a tool removes its campaign links.

The admin allowlist holds one Auth user. Content and Storage mutations through a user session
require that identity and the `aal2` JWT claim, which the local integration tests obtain by completing
TOTP. The audit trigger records the actor, operation and row summaries. For updates, it includes
the names of changed fields while leaving long content and contact values out of audit summaries.
The audit log is read-only to application roles. Only the service role can call the atomic
rate-limit RPC. The allowlist and rate counters live in the private schema.

The generated types describe the exposed `public` schema. The application factory uses the
publishable key so PostgreSQL evaluates requests under the applicable user session and RLS.
The public media bucket serves published objects. Draft media and CV files use separate private
buckets. The bucket configuration limits file size and declared MIME type.

## Role matrix

| Role                      | Content and relationships | Audit log | Public media   | Draft media and CV |
| ------------------------- | ------------------------- | --------- | -------------- | ------------------ |
| Anonymous                 | Read visible rows         | Denied    | Read           | Denied             |
| Authenticated non-admin   | Read visible rows         | Denied    | Read           | Denied             |
| Allowlisted admin, `aal1` | Read visible rows         | Denied    | Read           | Denied             |
| Allowlisted admin, `aal2` | Read and write            | Read      | Read and write | Read and write     |
| Service role              | Read and write            | Read      | Read and write | Read and write     |

All five roles were tested against the eleven content and relationship tables and three
operational tables with real PostgreSQL role grants and JWT claims. The ordinary-user SQL
case uses `aal2` to show that MFA alone grants no administrative access. The private allowlist
and rate-counter tables rejected direct access from all five roles.

The API suite exercised each of the fifteen role-and-bucket combinations. It checked upload,
list, download, replace, and delete, then verified the stored bytes and whether the file remained.
It also checked the direct public URL, the complete bucket inventory, and seeded reads through
PostgREST. API calls used actual local Auth tokens for signed-in users.

## Checklist evidence

| Check                         | Result                                                                                                                                                                                                                                               |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fresh database                | Supabase recreated PostgreSQL and applied both migrations in order, then loaded the seed.                                                                                                                                                            |
| Role and publication policies | All five PostgreSQL and all five Storage role rows passed. Private rows, drafts, future publication dates and unpublished relationship endpoints were checked.                                                                                       |
| Constraints and integrity     | Rejected out-of-range confidence, invalid enum and slug, malformed URL values, oversized arrays, missing publication date, invalid foreign key and a second profile row. Checked update timestamps, audit summaries, cascades and set-null behavior. |
| Deterministic sample seed     | Regenerated SQL matches the tracked file. Reapplying the seed preserved the hashes of all public tables, including row timestamps and audit history.                                                                                                 |
| Type and policy drift         | Regenerated TypeScript types and the migration-derived policy copy matched the tracked artifacts. The database workflow runs these checks and the role suite.                                                                                        |
| Application checks            | Frozen offline install, strict TypeScript, ESLint and Prettier passed. All 100 unit tests passed.                                                                                                                                                    |
| Browser regressions           | 230 passed across Chromium, Firefox and WebKit, with 34 intentional browser-specific skips and no unexpected failures. Both development gallery checks passed.                                                                                       |
| Dependency audit              | No known vulnerabilities reported at the high-severity threshold.                                                                                                                                                                                    |

The hosted Supabase project and GitHub Actions workflow execution remain unverified. File
byte validation and the public site's Supabase data integration are later-phase work.

See the [README](../../README.md#supabase-development) to reproduce the local checks.
