# K4os portfolio

Use Node 24 and the pnpm version in package.json. Install with `pnpm install --frozen-lockfile`
and start the local site with `pnpm dev`. The development-only component gallery lives at `/design`.

Run `pnpm check` for types, lint, formatting and unit tests. Install browser dependencies with
`pnpm exec playwright install --with-deps`, then run `pnpm test:e2e --workers=2` and
`pnpm exec playwright test -c playwright.gallery.config.ts`. Browser tests build and serve
the app over local HTTPS. The [foundation report](docs/reports/phase-01-foundation.md) records
the WebKit setup used on this workstation.

The sample preview and development seed read their rows from `lib/content/sample-data.ts`. Keep the published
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
RFC 9116 Canonical and Policy fields match the published URLs. External deployments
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
local allowlist slot needs to be empty. Use the Backup screen to export
content and Storage files. The export accepts up to 1,000 files and 64 MiB of
Storage data. To restore, use a target with the same migrations and
empty content tables and Storage buckets. Run `node --import tsx scripts/restore-backup.ts <archive.zip>`
with the target's Supabase URL and server key in the environment. Restore uploads
files and inserts the content rows in a database transaction. The owner account,
Auth settings and audit history need their own provisioning and retention.

## Intel reports and Chirpy migration

The public blog uses the same Supabase publication policy as the rest of the site.
A scheduled report becomes available at its publication time. Public reports
also appear in RSS and the sitemap. Records marked as sample stay out of both.

Run a report-only conversion from the local Chirpy checkout.

```sh
node --import tsx scripts/migrate-chirpy.ts ../K4os-1534.github.io --dry-run
```

Use `--output /tmp/portfolio-chirpy-review` in place of `--dry-run` to write a
new review directory. It contains `posts.json`, `redirects.json`, `report.json`
and normalized WebP assets under `assets/chirpy/`. Converted rows start as
private drafts. The report records unresolved syntax or assets and counts images
with empty alt text. Review those images before publication and supply descriptions
for images that carry information. The importer preserves each dated post's
local calendar day and the equivalent UTC publication instant.

Import the approved rows into the `posts` table as drafts. Keep each Storage path
relative to the export's `assets/` directory. Put the reviewed files in the
`portfolio-public` bucket when publishing the associated report. Keep the
`legacy_url` on each report to activate the app's exact 301 redirects for the
old `/posts/<slug>/` URLs once the report is public.

Keep the old GitHub Pages blog live until the new URLs appear in search results.
Add a banner inside the old theme's post template. Replace the example origin
and use the destination in `redirects.json` for posts with a changed slug.

```liquid
{% if page.layout == 'post' %}
  <aside aria-label="Report moved">
    <a href="https://portfolio.example/blog/{{ page.slug | uri_escape }}">
      Read this report on the K4os portfolio
    </a>
  </aside>
{% endif %}
```

For an old custom hostname backed by a redirect-capable host, configure a
permanent HTTP 301 for each source in `redirects.json` with its absolute new
destination. Keep the mapping one-to-one and verify the response and its
`Location` before retiring an old page. GitHub Pages on its default hostname
serves the banner as static HTML. The portfolio handles exact legacy paths
that are requested on its own host.

For comments, set `GISCUS_REPOSITORY`, `GISCUS_REPOSITORY_ID` and
`GISCUS_CATEGORY_ID` for a Discussions-enabled repository with the giscus
app installed. The embed loads near the comments section and follows the
resolved site theme. [Configure giscus](https://giscus.app/)

## Motion and illustration

The **Animations** switch is available in the desktop sidebar, mobile menu and
footer. The site initially follows the system motion preference and remembers
an explicit switch choice. The sky follows the viewer's local clock separately
from the chosen colour theme.

Use `?sky=morning`, `?sky=golden-hour`, `?sky=dusk` or `?sky=night` while
running `pnpm dev` to inspect a palette. These overrides are development-only.
The development console reports frame timings while the sky is visible and
animations are on.

Run `pnpm exec playwright test -c playwright.motion.config.ts` for the
production effect matrix and recorded Chromium measurements. Run
`pnpm exec playwright test -c playwright.motion-dev.config.ts` to check the
clock overrides and automatic degradation with deliberately slowed frames.
The SVG illustration slots live in `components/sections/scenes.tsx`.
`AvatarFrame` accepts an optional separately drawn blink layer.
