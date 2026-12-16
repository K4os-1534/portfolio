# Portfolio redesign plan

The [v2 brief](K4os%20Portfolio%20Redesign%20and%20Refactor%20Prompt%20%28v2%29.md)
changes the public design and replaces the on-site blog with external writeup cards.
The original requirements for the stack, privacy, authentication, accessibility and
verification continue to apply wherever v2 leaves them in place. Use the
[baseline audit](AUDIT.md) and [decisions log](DECISIONS.md) to resolve dependencies.

## Milestones

| Phase                 | Work                                                                                                                                                                                                                                                                                         | Exit evidence                                                                                                                                           |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R0 Safety net         | Tag Phase 7, create the redesign branch, capture the local database, inventory the existing site, preserve the supplied avatar source and record the baseline.                                                                                                                               | [R0 verification](docs/reports/redesign-r0-baseline.md), checksum manifest, audit and this plan.                                                        |
| R1 Design foundation  | Replace highlighted sage with Ember and use surface or border for neutral cases. Establish shared design tokens, component kit, original icons and development gallery. Faithfully trace the supplied cat into transparent SVG layers and derive the favicon, Apple icon and preview assets. | [R1 verification](docs/reports/redesign-r1-foundation.md), [visual review](VISUAL-REVIEW.md), AA contrast matrix and raw-color guard.                   |
| R2 Structure and data | Add public routes, shared nav and compatibility handlers. Introduce `blog_cards`, the optional dry-run converter and replacement relations. Switch routes and reads, remove retired features in separate commits and tighten CSP.                                                            | [R2 verification](docs/reports/redesign-r2-structure.md), [checklist](#r2-checklist) and [visual review](VISUAL-REVIEW.md#r2-structure-and-navigation). |
| R3 Illustrations      | Assemble the golden-hour room, portrait composition, avatar, window, desk, lamp, cup, plant and depth layers. Build separate replaceable SVG components for props, tool and project covers, skills, CPTS and Writeup motifs.                                                                 | [R3 verification](docs/reports/redesign-r3-illustrations.md), Playwright visual matrix and compressed scene asset budget.                               |
| R4 Public pages       | Complete Home, Work and details, Credentials, Writeups, About, Contact, 404, error, loading and empty states. Connect live stats, correct outbound links, CV and sample badges, then verify portrait layout and print.                                                                       | [R4 verification](docs/reports/redesign-r4-public-pages.md), [checklist](#r4-checklist) and [visual review](VISUAL-REVIEW.md#r4-public-pages).          |
| R5 Motion             | Add shared wind, petals in depth planes, lighting, dust, branch, steam, avatar breathing and blink, hover effects, fine-pointer parallax and scroll reveals.                                                                                                                                 | [R5 verification](docs/reports/redesign-r5-motion.md), [checklist](#r5-checklist) and [visual review](VISUAL-REVIEW.md#r5-motion).                      |
| R6 Admin              | Complete Writeups CRUD, preview, counters, reorder, publication, drafts and unsaved changes. Keep existing MFA, roles, audit and other editors; add sample filtering and transactional hide-all.                                                                                             | [R6 verification](docs/reports/redesign-r6-admin.md), [checklist](#r6-checklist) and [visual review](VISUAL-REVIEW.md#r6-admin).                        |
| R7 Hardening and QA   | Review headers, role boundaries, dependencies, privacy, copy, visual consistency, responsive and accessible states, broken links and active controls. Run Lighthouse, secret scan and defensive verification of configured access controls and ordinary authorized flows.                    | [R7 verification](docs/reports/redesign-r7-hardening.md), [checklist](#r7-checklist) and [visual review](VISUAL-REVIEW.md#r7-hardening-and-qa).         |
| R8 Launch kit         | Document deployment, smoke tests, social previews, announcement and rollback. Assemble final evidence, samples list and illustration handoff where needed.                                                                                                                                   | [Launch kit](LAUNCH.md), [R8 checklist](#r8-checklist) and [final verification](docs/reports/redesign-r8-launch.md).                                    |

## Migration checkpoints

1. Verify archive checksums. Add card schema and policies to a copy of the baseline and
   dry-run the converter before enabling writes. Accept only explicit HTTPS article URLs
   on the configured host allowlist. Record converted, rejected and skipped rows.
2. Preserve eligible project and CTF references by converting them to card references.
   Surface unresolved relationships in the dry run. Compare data, access policy and
   backup behavior before removing the old foreign keys and tables.
3. Land existing-URL compatibility before removing legacy page code. Verify exact status
   and destination, including descendants of `/blog`. Return HTTP 410 at `/feed.xml`.
4. Remove orphaned dependencies, environment names, CSS and CSP permissions in narrow
   commits. Record tests retired with their features and keep coverage for surviving behavior.
5. Rehearse the down migration with archived data. The `pre-redesign` tag restores code.
   Recovery of dropped records uses the verified archive and the documented database restore
   procedure.

Each checkpoint uses conventional commits. Run source, integration and Playwright checks
before and after each change. Keep changes local until the user authorizes publication.

## Visual verification

For each visual piece, capture 390, 768, 1440 and 1920 px in both themes. For page and
state regression baselines, include reduced motion on and off. Review several frames of
moving visuals. Record screenshots, the weakest detail, the improvement and the verdict
in `VISUAL-REVIEW.md`. Perform at least one revision and stop at five rounds with specific
handoff notes if the visual quality remains below the brief.

Keep the provided avatar's proportions, eye color, brows, blush, stripes and line wobble.
Review the transparent trace on light and dark surfaces. Isolate pose transforms and
reserve an invisible Home slot for a future chat bubble. Use the owner-provided image
as the reference when comparing both the trace and its derived assets.

## R2 checklist

- [x] Land the new routes, shared navigation and compatibility responses before removing legacy pages.
- [x] Verify the R0 archive checksums and dry-run the writeup conversion.
- [x] Add card schema, RLS and replacement relationships. Rehearse forward, reversal and reapply on a copy.
- [x] Switch public and admin reads and writes to the new schema. Retire the blog, feed, timeline, security page and legacy homepage code.
- [x] Remove orphaned dependencies and Giscus CSP permissions.
- [x] Verify the production browser, gallery and live Supabase flows.
- [x] Review the responsive screenshot matrix and record the revision in the visual review.
- [x] Finish the verification report with test results, migration counts and rollback steps.

## R3 checklist

- [x] Build the wide and portrait golden-hour compositions around the original avatar.
- [x] Add the independent wall, window, sakura, desk, monitor, lamp, cup, steam and plant artwork.
- [x] Add the tool, project, skill, CPTS and Writeups illustrations and gallery specimens.
- [x] Generate the room social preview and reserve a hidden chat slot.
- [x] Check the gzipped scene budget and generated asset consistency.
- [x] Complete visual critique and review the revised screenshot matrix.
- [x] Verify production browser behavior and write the final report.

## R4 checklist

- [x] Finish the wide and portrait Home, wire the public stats and review the CV and recruiter paths.
- [x] Finish Work, tool and project details, Writeups, About and the published handles.
- [x] Complete the CPTS and CTF views, including verify fallback, filters, lightbox and print.
- [x] Wire the letter-style Contact panel and verify the email fragment reveal and public fallback.
- [x] Complete the 404, error, loading and empty states. Keep direct access usable without JavaScript.
- [x] Update the samples report and record the visual critique and revised screenshots.
- [x] Verify the production browser and isolated database suites, then finish the verification report.

## R5 checklist

- [x] Add the shared gust clock for drifting petals, the sakura branch and cup steam.
- [x] Add layered light and dust, avatar breathing and blink, quiet arrival and desktop mouse parallax.
- [x] Add the nav underline, card lift, named-action sparkles and scroll reveals.
- [x] Connect the motion preference and verify system reduced motion, hidden and offscreen pause, still no-JS art and mobile limits.
- [x] Measure scene bytes, frame timings and slow-frame degradation.
- [x] Complete the screenshot review, record Lighthouse and browser regressions, and finish the verification report.

## R6 checklist

- [x] Complete Writeups CRUD, live preview, URL validation, counters and publication controls.
- [x] Verify draft autosave, unsaved warnings and version-checked reorder with drag and keyboard.
- [x] Add sample filters to every content editor and transactional hide-all to the restyled dashboard.
- [x] Keep the role gates, MFA, audit log, CV, project relationships and backup workflows.
- [x] Rehearse migration apply and reversal, and verify backup restore on separate local stacks.
- [x] Finish browser regressions, visual review and the verification report.

## R7 checklist

- [x] Harden response headers and verify the per-request CSP on production responses.
- [x] Run the Supabase table, Storage, seed and schema checks on a disposable stack.
- [x] Verify the admin boundaries, public regressions, mobile layouts and keyboard controls.
- [x] Run the Lighthouse CI gate and verify the browser bundles.
- [x] Review the design gallery, public captures, copy, links and credential print output.
- [x] Finish the verification report with remaining deployment and device checks.

## R8 checklist

- [x] Write the Vercel and Supabase deployment steps, environment map, and rollback procedure.
- [x] Rehearse local production smoke, verify the original archive, and restore and reverse the database on an isolated copy.
- [x] Verify Open Graph and X metadata and review the served share image.
- [x] Prepare the Search Console and announcement checklist and the owner content handoff.
- [x] Complete the final verification report and record hosted checks and owner inputs.
