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
