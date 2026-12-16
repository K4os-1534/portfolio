# K4os portfolio

Use Node 24 and the pnpm version in package.json. Install with `pnpm install --frozen-lockfile`
and start the local site with `pnpm dev`. The development-only component gallery lives at `/design`.

Run `pnpm check` for types, lint, formatting and unit tests. Install browser dependencies with
`pnpm exec playwright install --with-deps`, then run `pnpm test:e2e --workers=2` and
`pnpm exec playwright test -c playwright.gallery.config.ts`. Browser tests build and serve
the app over local HTTPS. The [foundation report](docs/reports/phase-01-foundation.md) records
the WebKit setup used on this workstation.

The sample preview and development seed share the fixtures in `lib/content/`. Keep the published
portfolio alias-only. Supply a public credential verification URL and approved contact handles
before enabling their individual links. The PDF in `app/cv/` is a labeled sample.

Set `NEXT_PUBLIC_SITE_URL` to the deployment origin for absolute URLs. The public security contact
record at `/.well-known/security.txt` expires on December 1, 2027. Renew it before that date
and verify its Contact and Canonical fields on the deployed origin.

## Supabase development

Install [Supabase CLI 3.5.0](https://github.com/supabase/cli/releases/tag/v3.5.0) and start Docker.
The following commands start the project's local services on loopback and load the sample seed.
Use a disposable local stack for the permission tests. They provision a temporary allowlisted
account in the project's single admin slot.

```sh
docker network inspect k4os-phase3-local >/dev/null 2>&1 || \
  docker network create --opt com.docker.network.bridge.host_binding_ipv4=127.0.0.1 k4os-phase3-local
supabase start --network-id k4os-phase3-local -x realtime,imgproxy,mailpit,studio,edge-runtime,logflare,vector,supavisor
pnpm db:check
pnpm test:db
```

Use `supabase db reset` to recreate the local database when testing changes to the migrations.
This clears local database contents. Copy `.env.example` to `.env.local` and use the local API URL
and publishable key from `supabase status` for the typed client.

After editing migrations, run `pnpm db:types` against the migrated schema. Keep RLS policy changes
in migrations whose names end in `_access.sql`, and regenerate the review copy with
`pnpm db:export-policies`. Run `pnpm db:seed` after editing the shared sample fixtures.
The [Phase 3 verification report](docs/reports/phase-03-database.md) describes permissions and evidence.

## Public content and cache

The public site reads Supabase using `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. For a standalone preview, set
`PORTFOLIO_SAMPLE_DATA=1` to use the explicitly labeled fixtures. A Supabase failure
in live mode displays the error boundary.

Set `NEXT_PUBLIC_SITE_URL` to the deployed HTTPS origin so the sitemap and the
RFC 9116 Canonical field match the published URLs. External deployments
should configure the security contact before launch.

Next caches the anonymous result for 60 seconds before starting background refresh.
After publishing or removing records, call the server-only revalidation endpoint
with an empty POST and an Authorization bearer value matching
`PORTFOLIO_REVALIDATE_SECRET`. Use a randomly generated secret and keep it in server
configuration. An accepted request returns HTTP 204 and expires the public data tag.

The public CV defaults to the bundled sample. To publish a reviewed, metadata-stripped
version, upload it to the private `portfolio-cv` bucket and configure
`PORTFOLIO_PUBLIC_CV_PATH` and `PORTFOLIO_PUBLIC_CV_SHA256` for that exact object.
Set `SUPABASE_SECRET_KEY` in server configuration. The route verifies the digest before
serving any bytes. Publish certificate and demo media through the `portfolio-public`
bucket. Certificate image paths require descriptive alternate text.

Run `pnpm exec playwright test -c playwright.public-db.config.ts` against the dedicated,
seeded local Supabase stack to verify the public pages and endpoints. The suite
creates and removes temporary sample rows and media.

## Administration

Set `ADMIN_PATH` to a unique lowercase path segment and `ADMIN_SESSION_KEY` to a
random 32-byte hex value. Set `SUPABASE_SECRET_KEY` on the server and
`NEXT_PUBLIC_SITE_URL` to the exact HTTPS origin used to access the deployed site.
The admin entry uses the configured path and stays out of public navigation,
robots.txt and the sitemap.

Create the owner account in Supabase Auth with signups disabled. Provision the one
allowed user from an elevated database console with
`insert into private.admin_allowlist(user_id) values ('OWNER_AUTH_UUID');`.
Sign in and add the displayed setup key to a time-based authenticator. The browser
needs a new sign-in when its one-hour session expires. Signing out everywhere
revokes each Auth session immediately for this site's admin policies.

An image uploaded for a draft remains in the private bucket. Explicitly select
public media and upload the approved image before publishing a record that uses it.
CV uploads are staged privately and stripped of document metadata. Review them and
select a version to publish. The selected database version takes precedence over the
Phase 4 environment-based CV pointer.

Run `pnpm exec playwright test -c playwright.admin.config.ts` against the dedicated
seeded local Supabase project. The suite provisions temporary accounts, so the
local allowlist slot needs to be empty. Set `PORTFOLIO_TEST_DB_CONTAINER` to the
matching Docker database container when using a custom local stack. Set
`PHASE5_ALL_ENGINES=1` to include Firefox and WebKit.

Use the Backup screen to export a version 2 archive of
content and Storage files. The export accepts up to 1,000 files and 64 MiB of
Storage data. To restore, use a target with the same migrations and
empty content tables and Storage buckets. Run `node --import tsx scripts/restore-backup.ts <archive.zip>`
with the target's Supabase URL and server key in the environment. Restore uploads
files and inserts the content rows in a database transaction. Restore version 1 archives against the pre-redesign schema. The owner account,
Auth settings and audit history need their own provisioning and retention.

## Writeups

Use **Writeups** in the admin panel to edit external cards. The title is limited
to 80 characters, description to 160 and optional tag to 40. The card preview
updates as you edit. Drafts autosave. To publish or unpublish, change **Published**
and select **Save record**. Choose **All records** to drag cards into order or use
their **Up** and **Down** buttons. The **Sort order** field also accepts an integer.
Use `BLOG_ALLOWED_HOSTS` to set a comma-separated list of exact host names. A
missing configuration uses the existing GitHub Pages blog.

Editors have a **Sample content** checkbox and a **Sample filter**. On the
dashboard, **Hide all samples** unpublishes every published database sample
and keeps it available as a draft. Set `SHOW_SAMPLE_BADGES=0` to hide the
public badge labels.

`/blog` and its descendants redirect to `/writeups` with 301. `/security`
redirects to Home with 301. `/feed.xml` returns 410.

Run the legacy archive converter as a dry run before retiring the old tables.

```sh
node --import tsx scripts/convert-writeups.ts archive/pre-redesign
```

See the [R2 verification report](docs/reports/redesign-r2-structure.md) for the
migration order, counts and reversal procedure.

## Public Contact

In the Links editor, choose `email` and leave URL blank. Enter the local part
(before the at sign) as the first email fragment and the domain as the next
fragment. Publish the row and clear its Sample flag. The Contact panel requests
the fragments when opened and builds a mailto link when a visitor chooses
**Show email address**. About and Contact use the published profile links for
GitHub, Hack The Box, TryHackMe, LinkedIn and Discord. The configured K4os
GitHub profile remains available if an email address is pending.

## Motion and illustration

The **Animations** control is available in the footer and the mobile menu. The
site starts with the system preference and remembers an explicit selection. The
design gallery shows the layered avatar poses.

## Room motion

Home and the public catalog use the existing **Animations** switch in the
footer and mobile menu. On the first visit the switch follows the system
preference. A visitor's explicit choice is remembered. The room has still art
when motion is off or JavaScript is unavailable.

Run the artwork drift check with `pnpm design:room:check`. With a sample-mode
production build running over the project's local HTTPS harness, run
`node tests/support/measure-motion.mjs` to record frame times, long tasks,
layout shift and particle counts at mobile and desktop widths in both themes.

## Hardening and QA

The [security verification checklist](SECURITY-TESTING.md) maps the local checks
to their tests. Run the production Playwright and axe suite with
`pnpm test:e2e`. Use the gallery config separately for the development-only
`/design` route.

Build with `PORTFOLIO_SAMPLE_DATA=1` and
`NEXT_PUBLIC_SITE_URL=https://127.0.0.1:3100` for Lighthouse. With Chrome available
on the machine, run the two commands below. The collector starts the local HTTPS
test server and takes three mobile measurements per route.

```sh
pnpm dlx @lhci/cli@0.17.0 collect --config=.github/lighthouserc.json
pnpm dlx @lhci/cli@0.17.0 assert --config=.github/lighthouserc.json
```

CI builds with synthetic values for the three server-only settings. Use those
same values with `node scripts/check-browser-secrets.mjs` to check that they
didn't reach the browser assets. Gitleaks scans the built assets and Git history
separately.

## Release handoff

Use the [launch kit](LAUNCH.md) for the staged deployment, local and hosted
smoke commands, social checks, rollback, and announcement checklist. The
[content guide](CONTENT-GUIDE.md) lists the exact owner inputs and artwork slots.
