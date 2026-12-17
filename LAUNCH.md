# Portfolio launch kit

Use the reviewed commit on `redesign-v2` as the release source. Record the commit,
Vercel project and team, public HTTPS origin, Supabase project, and last working
deployment in the private release notes.

## Prepare Supabase

1. Use a separate Supabase project for Preview. In production, review the
   current migration history and export a recovery copy before applying changes.
   Keep database recovery and Storage file copies together. Supabase database
   backups include Storage metadata. Copy the actual files separately. The
   portfolio’s Backup screen exports the content and associated files. Record
   Auth setup, the administrator allowlist and audit retention separately.
   The migration `20261217021326_simplify_tools_and_skills.sql` removes
   `tools.language` and `skills.tactic`. Export these values before migrating.
   Coordinate the new editor and schema release so saves use the same fields.
   Reverting to the previous editor also requires restoring those columns,
   their original values and the skill index from the backup.
   [Supabase backup reference](https://supabase.com/docs/guides/platform/backups)
2. From the release checkout run `supabase link --project-ref PROJECT_REF` with
   the intended project reference. Review `supabase migration list --remote` and
   `supabase db push --remote --dry-run`. For an empty project or one already on the
   redesigned schema, apply the reviewed pending migrations with
   `supabase db push --remote`. The bundled seed is for local fixtures.
   [Supabase migration guide](https://supabase.com/docs/guides/deployment/database-migrations)
3. For a populated v1 database, use the staged conversion in the
   [R2 verification report](docs/reports/redesign-r2-structure.md#migration-and-recovery).
   Review the eligible article URLs and relationship mapping before running the
   retirement migration that removes the old tables. Preserve the R0 archive
   alongside the current export.
4. Disable public Auth sign-ups and enable TOTP enrollment and verification.
   Create the owner’s Auth user and add that user’s UUID to the single
   `private.admin_allowlist` slot. Enroll MFA from the admin sign-in screen.
   Check the [content handoff](CONTENT-GUIDE.md) for the owner data and CV.

## Set Vercel environments

Import the repository as a Next.js project with the repository root and Node 24.
Use the lockfile and the declared pnpm version. Enter environment settings in
Vercel and keep Preview tied to its own Supabase project. Use the
[environment template](.env.example) for local development.

| Variables                                                          | Value                                                                                                               |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                                             | Exact HTTPS origin serving that environment. Use the canonical production hostname for the staged production build. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | API URL and publishable key of the matching project.                                                                |
| `SUPABASE_SECRET_KEY`                                              | Server-only project secret key for the admin and CV service.                                                        |
| `ADMIN_PATH`, `ADMIN_SESSION_KEY`                                  | Private admin path segment and a separate 32-byte hex secret.                                                       |
| `PORTFOLIO_REVALIDATE_SECRET`                                      | Separate random server-only value for authorized cache invalidation.                                                |
| `PORTFOLIO_SAMPLE_DATA`, `SHOW_SAMPLE_BADGES`                      | Use `0` for live reads and `1` for the sample badges in production.                                                 |
| `BLOG_ALLOWED_HOSTS`                                               | Exact approved article hosts, comma-separated. The owner’s existing blog is `k4os-1534.github.io`.                  |
| `PORTFOLIO_PUBLIC_CV_PATH`, `PORTFOLIO_PUBLIC_CV_SHA256`           | Optional exact object path and SHA-256 for a reviewed fallback CV. The active admin CV takes precedence.            |

Generate secrets separately with `openssl rand -hex 32`. Rotate the admin session
key by replacing it and deploying, then sign in again. For Supabase key rotation,
create the replacement in the matching project, update the environment,
redeploy and verify before retiring the old key. Refresh any external
revalidation caller when changing its secret. Review whether the rollback
deployment still has valid credentials.

## Stage and release

1. Run the repository verification suites and inspect their results. Review
   pending sample content, publication flags, CV, the public handles and the
   security contact. The current `security.txt` uses the owner’s GitHub profile
   and expires 1 December 2027.
2. For a custom domain, add it to the correct Vercel project and copy the records
   Vercel shows into the DNS provider. Verify DNS and TLS. Set
   `NEXT_PUBLIC_SITE_URL` to the final HTTPS hostname and rebuild when it changes.
   Keep a single preferred host and redirect intentional alternate hosts.
   [Vercel custom domain setup](https://vercel.com/docs/domains/working-with-domains/add-a-domain)
3. Link the checkout to the intended Vercel project. Stage the exact release
   commit using `vercel deploy --prod --skip-domain`. Inspect the deployment and
   record its URL, commit and environment. Use the smoke commands below on the
   staged deployment. Preview sign-in can be exercised on a separate Preview
   environment whose origin matches its host. The production admin checks
   require the canonical host because session mutations verify the Origin.
   [Vercel deploy](https://vercel.com/docs/cli/deploy)
4. Promote the tested staged URL with `vercel promote STAGED_URL`. Run the
   same checks again on the public hostname and check the production logs.
   [Vercel promotion](https://vercel.com/docs/deployments/promoting-a-deployment)

## Smoke checks

From a checkout with dependencies installed, use one command for the public
origin and use the canonical override for a separate staged hostname.

```sh
SMOKE_REQUIRE_OWNER_CV=1 node scripts/smoke-launch.mjs https://portfolio.example
SMOKE_REQUIRE_OWNER_CV=1 SMOKE_CANONICAL_ORIGIN=https://portfolio.example \
  node scripts/smoke-launch.mjs https://staged-deployment.vercel.app
```

For a protected staged build with Vercel automation bypass enabled, load the
bypass value into `SMOKE_VERCEL_BYPASS_SECRET` in the trusted environment before
running the check. The script sends it only to the supplied host. Use the
public check without bypass after promotion.
[Vercel automation bypass](https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation)

- Open Home on a desktop and phone. Follow Work to the featured project and a
  tool. Open Credentials, verify the CPTS link or its pending state, and open
  the external Blog article. Test the Contact panel, room pause control and
  the approved CV download.
- Use the canonical HTTPS origin to sign in with MFA. Verify the dashboard and
  download an admin backup. Use the separate Preview project for test writes.
- Confirm that the live canonical, social image and sitemap all use the same
  public origin. Inspect the card with LinkedIn Post Inspector and Meta Sharing
  Debugger. Verify the room artwork, the page title and description, and the
  alias-only identity. Check the X preview in an account’s post composer when
  available. Use the live URL so platforms can fetch the image.
- Submit `/sitemap.xml` under the verified property in Google Search Console.
  Inspect Home, Work, Credentials and Blog. Confirm redirects from
  `/writeups`, old blog descendants and `/security`, and HTTP 410 for the old
  feed. Sample detail pages carry noindex and stay out of the sitemap.
  [Google sitemap guide](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)

## Rollback

- For an application regression, verify that the prior production deployment
  accepts the current schema and uses valid keys. Use `vercel rollback PREVIOUS_URL`
  and run the public smoke checks. Hobby supports rollback to the immediately
  previous production deployment. Check its status with `vercel rollback status`.
  Review production domain assignment before resuming normal deployment.
  [Vercel rollback](https://vercel.com/docs/cli/rollback)
- For data recovery, stop writes, export the current data, and rehearse the
  recovery in a separate project. The v2 ZIP restore expects the same migrated
  schema and empty content tables and Storage buckets. Restore and verify the
  rows and file bytes before connecting the app to the recovered data. The app
  deployment and Supabase recovery are separate operations.
- For a deliberate return to `pre-redesign`, take the backup and stop writes
  before applying the three down scripts in order. Apply
  [the R6 function rollback](supabase/rollback/20261215175413_admin_workflows_access.sql),
  [the legacy table restore](supabase/rollback/20261211022318_restore_legacy_content.sql),
  then [the card archive and removal](supabase/rollback/20261211022315_archive_writeup_cards.sql).
  Apply each with `psql -v ON_ERROR_STOP=1` on the verified target. Verify legacy
  tables, archived cards and relationships, reconcile migration history, and
  pair the recovered schema with the matching app. Keep the v2 ZIP for
  recovery into a fresh v2 schema. The first-launch case may have no prior
  production deployment. Keep the staged build private while correcting it.

## Announcement checklist

- [ ] Confirm the production URL, contact route, CV visibility and final sample labels.
- [ ] Check the social card on the platforms where the URL will be shared.
- [ ] Approve the public copy, channel list and posting time.
- [ ] Share the canonical URL in those channels and update the relevant profile links.
- [ ] Check the posted links and monitor production errors after sharing.

Draft for owner review

> I’ve redesigned my portfolio around K4os and his golden-hour room. You can
> explore my tools and projects, browse my credentials, and find my
> writeups on the blog. If you’d like to talk about a red team role, a CTF,
> or a tool, you can reach me through Contact. [Portfolio URL]
