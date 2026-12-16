# K4os portfolio final verification

Reviewed 16 December 2026 on `redesign-v2`. The redesign, local launch
rehearsal and handoff are complete. Production assignment and announcement
await the owner’s release. Use the [launch kit](../../LAUNCH.md) for that
sequence.

## What changed

The project retains its Next.js, TypeScript, Tailwind and Supabase foundation.
The redesign introduces the layered owner avatar, golden-hour room, Ember
tokens and original artwork. The public site now has separate Home, Work,
Credentials, Writeups and About routes, with Contact in the shared navigation.
The redesign adds live stats, credential and CV workflows, and motion controls
that honor the visitor’s preferences.

The onsite blog, RSS, comments, timeline, standalone security page and dossier
interface were retired. Writeups opens the original articles on the owner’s
blog. The legacy blog paths and security URL redirect, and the feed returns
HTTP 410. The RFC 9116 contact resource remains available. The admin includes
MFA, an audit log, Writeups publishing and ordering, sample filters and a
transactional hide-all action. Details of the migration, backups and retired
routes are in the [R2 report](redesign-r2-structure.md#routes-and-compatibility).

## Verification record

| Phase     | Evidence                                                                                                                                                                                                                                                                             |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| R0        | Captured the baseline and tagged `pre-redesign`. R8 rechecked SHA-256 and row counts for all 17 archived tables. [Baseline report](redesign-r0-baseline.md)                                                                                                                          |
| R1 and R2 | Reviewed the avatar, palette and gallery. Verified route compatibility, archived legacy data, converted relationships and policy changes. [Design foundation](redesign-r1-foundation.md) · [Structure and data](redesign-r2-structure.md)                                            |
| R3 to R5  | Reviewed the room and catalog art, tested public states and motion across viewports, and measured the scene asset and frame budgets. [Illustrations](redesign-r3-illustrations.md) · [Public pages](redesign-r4-public-pages.md) · [Motion](redesign-r5-motion.md)                   |
| R6        | Preserved protected admin workflows, verified sample hide-all and restored the version 2 export. [Admin report](redesign-r6-admin.md)                                                                                                                                                |
| R7        | Passed 227 public browser cases, 33 admin cases, 10 live-data cases and the table and Storage role matrix. Lighthouse CI passed the 15-run mobile gate, with Home at 99 Performance and 1.39 s LCP. Printed Credentials in both themes. [Hardening report](redesign-r7-hardening.md) |
| R8        | Passed 132 unit tests, the 10 live Supabase public tests and the production HTTPS smoke script. The room asset check passed at 35,670 bytes gzip across the tracked variants, avatar and grain. The dependency audit found no known vulnerabilities.                                 |

The R8 smoke script passed in sample mode and against the seeded local Supabase
stack. It checked five pages with a crawler user agent, canonical and social
tags, the 1200 × 630 PNG, security headers, sitemap, robots, security contact,
redirects, missing routes and the CV download. The served social image
matched the tracked asset byte for byte. At 1200 × 630 the central avatar remains
clear against the room, with the sakura window and desk lamp visible. The
existing art was retained. Key screenshot and critique records are in the
[visual review](../../VISUAL-REVIEW.md).

In a new local Supabase stack with the seed disabled, the version 2 archive
restored all 11 content tables and two byte-equivalent Storage files. The
three down scripts removed the R6 functions, restored the legacy tables and
preserved the card rows in the rollback archive. The rehearsal used isolated
test data. The Vercel application rollback is a separate hosted action
documented in the launch kit.

## Sample inventory and owner handoff

| Where             | Sample                                                                                                                                                            | Owner replacement                                                   |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Profile and About | Editable seeded student tagline, short bio, motivation and broad location.                                                                                        | Review and publish the Profile fields.                              |
| Home              | CPTS, CTF and tool stats can use labeled fixtures where the matching owner records are absent.                                                                    | Publish owner data in Certificates, CTF Events and Tools.           |
| Tools             | Field Index and Contact Sheet prototype cards and usage examples.                                                                                                 | Add approved tool details, repositories and optional demo media.    |
| Projects          | Paper Trail, its tool relationship and its link to the Cap card in the database seed.                                                                             | Add a real project and select the related tool and writeup records. |
| Skills            | Asset mapping and Reading event logs with sample evidence.                                                                                                        | Publish the owner’s skill entries and supporting evidence.          |
| Credentials       | Field Notes CTF event and practice certificate. The CPTS display uses the real credential name with sample catalog fields and a pending credential-specific link. | Supply the approved credential URL, event details and images.       |
| Writeups          | The Cap card links to the owner’s existing article. Its description, tag, motif and order are editable sample fields.                                             | Review the card or publish other approved articles.                 |
| Links             | The seeded GitHub row uses the owner’s public GitHub profile. Contact falls back to this profile while published email fragments are absent.                      | Confirm handles and set the public contact preference.              |
| CV                | Bundled alias-only sample PDF, identified on the site and download.                                                                                               | Review, upload and publish the owner PDF.                           |

The owner-CV smoke gate correctly rejected the bundled sample. Keep the
fixtures labeled until the owner content is ready. The complete
[content and artwork handoff](../../CONTENT-GUIDE.md) identifies which fields
and assets to supply. If commissioned art is added later, keep the avatar’s
layered trace and the art slots. The Home chat slot is reserved for the
future 3D avatar and chatbot work.

## Outstanding production checks

Vercel deployment, custom DNS and TLS, hosted rollback, authenticated production
smoke, third-party social cache rendering, Search Console and publication of the
announcement require the live project and canonical URL. Repeat the smoke test
after domain assignment and verify the owner-approved CV and CPTS evidence.
Native Safari, spoken screen-reader testing and field INP remain unverified.
The external header scan requires the public host.

[R8 checklist](../../PLAN-V2.md#r8-checklist) · [Security checks](../../SECURITY-TESTING.md)
