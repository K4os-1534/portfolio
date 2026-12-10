# K4os portfolio

Use Node 24 and the pnpm version in package.json. Install with `pnpm install --frozen-lockfile`
and start the local site with `pnpm dev`. The development-only component gallery lives at `/design`.

Run `pnpm check` for types, lint, formatting and unit tests. Install browser dependencies with
`pnpm exec playwright install --with-deps`, then run `pnpm test:e2e --workers=2` and
`pnpm exec playwright test -c playwright.gallery.config.ts`. Browser tests build and serve
the app over local HTTPS. The [foundation report](docs/reports/phase-01-foundation.md) records
the WebKit setup used on this workstation.

The static homepage reads its sample rows from `lib/content/sample-data.ts`. Keep the published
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
