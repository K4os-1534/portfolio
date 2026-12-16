# Visual review

## R1 design foundation

Captures are under `test-results/redesign-r1/visual/`. Filename prefixes give viewport
width, theme and motion setting. The gallery capture command is
`node tests/support/capture-design.mjs http://127.0.0.1:3000/design`. It renders the
gallery in Chromium at 390, 768, 1440 and 1920 px in light and dark with each motion
preference. Section, dialog, focus tooltip and Home screenshots use reduced motion
for stable review.

### Initial review and revision

| Item                   | Capture                                                                                                                  | Weakest detail                                                                                                                             | Change                                                                                                                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Avatar trace and stage | `round-1/390-light-reduce-avatar.png`, `round-1/390-dark-no-preference-gallery.png`                                      | The deep brown panel hid the edges of the black whiskers. The mobile comparison left the night panel alone in its row.                     | Warmed the preview backdrop in dark mode and grouped the two traced renderings on mobile below the original. Matched the scale of the traced and source specimens more closely.                                                |
| Layered pose           | Rasterized the initial SVG blink against the light paper.                                                                | The eye partition caught the tip of the right ear. The compressed eye paths were too wide and tapered.                                     | Refined the eye partition to keep that ink on the head and shortened the eye transforms.                                                                                                                                       |
| Palette and grain      | `round-1/390-light-reduce-palette.png` and the light and dark gallery captures                                           | The texture was more visible than the subtle paper grain called for. A fixed layer also ended midway through the tall gallery capture.     | Reduced opacity, pre-rendered both ink tints and kept the grain on a separate viewport layer. Extended the visible tile only during full-page captures. Kept the color shift in the backdrop and the Ember interaction states. |
| Icon family            | `round-1/390-light-reduce-icons.png`                                                                                     | The image-analysis and lock symbols looked slightly smaller than the rest of the family in the same grid.                                  | Widened their outlines to balance their visual weight. Kept the common round stroke and cap.                                                                                                                                   |
| Components and gallery | `round-1/390-light-reduce-components.png`, `round-1/390-light-reduce-tooltip.png`, `round-1/390-light-reduce-dialog.png` | The tooltip's visible state lost its padding. The gallery header carried the dossier's descriptor.                                         | Gave the tooltip its own padded paper surface and Escape handling. Hid the dossier descriptor in the gallery and used the shared section heading there.                                                                        |
| Browser capture        | `round-2/390-light-reduce-avatar.png`, `round-2/390-light-reduce-tooltip.png`                                            | The revised mobile view had clearer marker edges and tooltip spacing. The source image could still load late when captured below the fold. | Loaded the comparison PNG eagerly within the development gallery and included the static blink specimen in the final matrix.                                                                                                   |

### Final review

Reviewed the 16 final gallery captures in `visual/compositor/` at 390, 768, 1440 and
1920 px, in both themes and both motion settings. That folder also has 56 component,
dialog, tooltip and Home views. The [gallery contact sheet](docs/reports/redesign-r1-gallery.webp) shows
the opening view at each width and theme.

| Item                      | Final capture suffix                                             | Verdict                                                                                                                                                                                                                                                                                        |
| ------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Avatar and backdrop       | `-avatar.png`, `-gallery.png`                                    | Ready for production use. The independent marker and eye layers retain the recognizable shape and pupils. The warmer night panel makes the black outline legible. The manually closed white interior and flat marker colors are the closest clean vector fit to the source's soft pixel edges. |
| Palette and typography    | `-palette.png`                                                   | Ready. Ember reads as the interaction color, and the reduced paper grain keeps the legibility and contrast of the text. The palette stacks at mobile and tablet widths and compares side by side on desktop.                                                                                   |
| Icon family               | `-icons.png`                                                     | Ready. The revised lock and image glyphs now read at the same weight as neighboring icons. The labels and icon grid remain aligned in both themes with no clipped silhouettes.                                                                                                                 |
| Gallery and kit           | `-components.png`, `-dialog.png`, `-tooltip.png`, `-gallery.png` | Ready. The narrow layouts wrap controls without side scrolling. The calm wide layout keeps the same paper edges and spacing. Evidence text stays inside its padded tooltip, and dialog boundaries read on the scrim.                                                                           |
| Existing Home integration | `-home.png`                                                      | The brand mark fits the existing frame and the new accents read on the current layout. Its room composition and room-specific social preview are future phase work.                                                                                                                            |

The favicon, Apple icon and avatar share image were generated from the same trace and
inspected separately. The smallest favicon naturally loses tiny details, including the
secondary pupil highlights. The larger icons and trace keep those shapes.

## R2 structure and navigation

The Chromium production matrix includes Home, Work, one tool and project detail,
Credentials, Writeups, About, 404, the 500 preview and the open Contact panel
at 390, 768, 1440 and 1920 px. It uses both themes and both motion settings.
The mobile sheet was captured at 390 and 768 px. There are 168 stills plus
three sheet transition frames at 70, 200 and 420 ms. The full matrix is in
`test-results/redesign-r2/visual/production/`. The
[contact sheet](docs/reports/redesign-r2-navigation.webp) shows a selection.

| Surface                       | Review and revision                                                                                                                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Writeups card                 | The first mobile dark cover rounded inward where it met the card body. The revised cover follows the one outer card outline, giving the title and tags a continuous surface. The description and outbound action fit at 390 px.                                                 |
| Navigation and Contact        | Verified the active underline, separate CV and Contact actions and the change from the compact menu at 768 px to the navbar at 1440 px. The mobile sheet and Contact fit without horizontal overflow. The transition frames show the sheet moving over stationary page content. |
| Work, details and Credentials | Cards stack at phone widths and spread at larger widths. The typography, evidence buttons, sample labels and filters remain readable in both themes. Tool and project illustrations are tracked in R3.                                                                          |
| Home, About and error states  | The trace reads on both themes. The Home action identifies the sample PDF. The error preview presents a legible recovery link at phone widths. The plain avatar stage serves as the interim Home composition and is replaced by the R3 room.                                    |

## R3 room and catalog illustrations

The first review used 16 Home and gallery captures. The revised matrix has
112 captures of Home, the illustration gallery, Work, both detail types,
Credentials and Writeups at 390, 768, 1440 and 1920 px in each theme and motion
preference. The 16 Home captures use the final paint-deferred build. The full
files are in `test-results/redesign-r3/visual/` under `initial/` and `final/`.
[Room matrix](docs/reports/redesign-r3-room.webp) ·
[Catalog and prop overview](docs/reports/redesign-r3-catalog.webp)

| Surface                           | Initial evidence and weakest detail                                                                                                                                 | Revision and verdict                                                                                                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Wide room and avatar              | `initial/1440-dark-home.png`. The sharp light bands crossed the headline. Shared vertical padding also pushed the footer below the 900 px frame.                    | Softened the light edges, reduced opacity and adjusted the Home inset. The avatar remains the focal point, copy sits in calm space, and the composition and footer fit at 1440 and 1920 px.                                     |
| Portrait, window and sakura       | `initial/390-light-home.png`, `initial/768-dark-home.png`. The first phone crop put too much window frame off the left edge.                                        | Shifted the window to retain more of the blossoms and used a shallower upper-left light spread. Repositioned the desk props for the portrait composition. The landscape and portrait both show the same furnishings.            |
| Desk, monitor and lamp            | `initial/390-dark-gallery.png`, `initial/1440-dark-home.png`. The monitor stand and lamp stem lost definition on the dark wall.                                     | Brought the pair inward from the wide right edge, added a reflected edge on the monitor stand and warmed the stem. They read as separate silhouettes in the room and in the standalone specimens.                               |
| Plant, cup, steam and petals      | `initial/390-dark-gallery.png`, `initial/390-light-home.png`. The foreground grouped too tightly on the wide right side and the cup shadow competed with the steam. | Spaced the cup from the monitor, preserved the warm rightward shadows and kept the plant on its own side. The highlights and the steam curls are visible at phone size. Reviewed the individual props against the shared grain. |
| Tool, project and Writeups covers | `initial/390-dark-gallery.png`. The common cover light patch competed with the objects.                                                                             | Muted and curved the light patch. The terminal, picture lens, project notes and notebook read at card size. The two tool motifs carry through to Writeups.                                                                      |
| Skill tiles and CPTS illustration | `initial/390-dark-gallery.png`. Small strokes were the least legible when the tiles were viewed at full-page scale.                                                 | Reviewed cropped specimens at their rendered sizes. Added two short highlights to the CPTS surround. The light paper keeps the mapping and evidence icons distinct in both themes without expanding their slots.                |
| Share image                       | `app/opengraph-image.png`. The room crop needs a larger avatar to stay readable when shared at thumbnail size.                                                      | Composited the traced avatar at 330 px in the wide room above the desk. The window, desk and avatar remain distinct at reduced sizes.                                                                                           |

The art is ready for the static R3 composition. The strokes and simplified
painted shapes keep the illustration consistent with the catalog. Props remain
in distinct source components for replacing them or animating them within the
room. The upper-right space is reserved for the R4 live stats.

## R4 public pages

The review uses Chromium production captures under
`test-results/redesign-r4/{initial,final}/`. The final matrix covers 390, 768,
1440 and 1920 px in light and dark, with both `reduce` and `no-preference`.
Full-page captures include the public catalog and status pages. Interaction
captures include Contact before and after reveal, pending CPTS verification,
credential search with no results, print and slow navigation. Another 48
captures under `test-results/redesign-r4/live-visual/` show the certificate
lightbox, empty Work and empty Writeups at the same widths, themes and motion
settings. The Contact reveal uses a reserved test address. The lightbox uses a
labeled test certificate from the isolated database.

[Page contact sheet](docs/reports/redesign-r4-pages.webp) ·
[State contact sheet](docs/reports/redesign-r4-states.webp) ·
[Lightbox and empty catalog contact sheet](docs/reports/redesign-r4-live-states.webp)

| Piece                         | Initial review                                                                                                               | Revision and verdict                                                                                                                                                                                                                                                        |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                          | At 390 px the long CTF chip overlapped the sakura window frame.                                                              | Shortened the visible portrait label and kept “event” for assistive technology. The portrait scene keeps the window, three chips and controls distinct. The 1440 and 1920 captures fit within the viewport.                                                                 |
| Work and details              | The tool cards had room for a clear action and compact metadata. Requirements took more prominence than the tools' features. | Added the status and sample chips beside the Open action. Detail pages lead with the art or demo media and put the features into a wrapping group. Project and skill sections preserve their own illustrated designs.                                                       |
| Credentials and print         | The printed layout carried the full decorative banner, with content close to the page edge.                                  | Removed the banner from the printed layout and used dark ink on white paper with page margins. The light and dark A4 proofs keep the credential and event names on one page. The live lightbox keeps the full image, caption and focused close control within the viewport. |
| Writeups and About            | The grid and illustrations held at the narrow sizes. The single seeded Writeups card leaves room for later records.          | Kept the responsive grid and the two-line description clamp. About places its short copy beside the curious avatar at larger widths and under it on mobile.                                                                                                                 |
| Contact and verification      | The first Contact panel shared the generic dialog surface.                                                                   | Gave Contact a shallow gradient and Ember top edge. Its controls remain visible at 390 px. The pending verifier uses the quieter shared paper dialog.                                                                                                                       |
| Loading, empty, 404 and error | The skeleton needs to read during a slow transition without moving the page.                                                 | The compact overlay clears after navigation. The empty, missing and error views use separate avatar poses and keep the next action in the normal reading order. The live empty layouts retain the Work section headings and the Writeups link to the external blog.         |

The Home captures waited for both lazy room images to render. Print capture
files use the `-credentials-print.png` suffix, with A4 PDFs at 1440 px in both
themes. The final report records the browser and database verification results.

## R5 motion

The 216 captures cover the room and public routes at 390, 768, 1440 and
1920 px in both themes and both system motion preferences. The captures under
`test-results/redesign-r5/{initial,final}/` include the resting scene, a blink
frame, the named-action sparkle, the catalog and detail pages, Contact and
credential empty states, and the 404 and error pages. Eight additional frames
record the shared gust near its peak, paired with the layer play states in
`test-results/redesign-r5/motion-states.json`. Four follow-up captures under
`test-results/redesign-r5/parallax-retest/` show the fixed-size desktop layers
at 1440 and 1920 px in both themes. The room border stays filled while the
scenery moves.

| Piece                 | Initial review                                                                                                                                          | Revision and verdict                                                                                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Room and avatar       | Some foreground petals were prominent beside the avatar in the portrait dark scene. The closed-eye pose stretched each lid across the entire eye width. | Softened the foreground petals and shortened the eyelids in the closed frame. The silhouette and red pupils read in both themes. The still room retains its branch and steam.              |
| Shared wind and light | The desktop frame probe dropped frames with the light, dust and steam moving inside the room SVG.                                                       | Moved those effects to separate layers. Steam stays aligned with the mug in both compositions and the light has room to shift without obscuring the heading. The final frame probe passed. |
| Public catalog        | A wide field of foreground petals could compete with labels, search controls and dense tool details.                                                    | Kept the catalog paths at the outer edges in both depth planes. The cards, details, Contact panel and credential controls remain clear.                                                    |
| Interactions          | The scroll reveal needed to preserve readable text throughout the effect.                                                                               | Kept reveal opacity at 99% or higher and shortened the rise to 7 px. The active nav line remains legible in the still view. Sparkles are brief and limited to Download CV and Contact.     |
| Dark composition      | The room already has visible dust, a warm window and gentle movement around the avatar.                                                                 | Retained the same atmosphere across both themes. The dark scene keeps its own quieter backdrop.                                                                                            |

[Room contact sheet](docs/reports/redesign-r5-room.webp) ·
[Catalog contact sheet](docs/reports/redesign-r5-catalog.webp) ·
[Shared wind contact sheet](docs/reports/redesign-r5-gusts.webp)

## R6 admin

The first pass captured the dashboard, Writeups and CV at 390 and 1440 px in
both themes. The revised Chromium production matrix contains 272 captures
under `test-results/redesign-r6/final/`. It covers the 12 admin screens,
including all eight editors, plus sign-in, TOTP, a filtered empty list, an
invalid URL and the delete dialog. Each was captured at 390, 768, 1440 and
1920 px in light and dark, with both system motion preferences. Every screen
in the matrix fit within its viewport width.

| Surface         | Initial review and revision                                                                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard       | The count cards were tall at 390 px. The icon and title now share a row, and the counts sit beside Manage. The overview fits more cards in view while keeping the actions separate.                |
| Writeups        | The wider view keeps the public card alongside the editor as the form scrolls. The mobile layout stacks the card after the fields. Ember checkbox accents match the save action.                   |
| Empty and error | The first CV view had a plain empty message. It now uses the same illustrated state as the filtered editor. The invalid host message stays next to the URL and the preview omits the invalid link. |
| Dialog and auth | The delete dialog keeps both choices visible at 390 px. Sign-in and TOTP fit both themes at the narrow and wide sizes. The review captures the TOTP entry screen without a setup secret.           |

[Dashboard contact sheet](docs/reports/redesign-r6-dashboard.webp) ·
[Editor and states contact sheet](docs/reports/redesign-r6-editor.webp)

## R7 hardening and QA

Reviewed 176 local Chromium captures at 390, 768, 1440 and 1920 px in both
themes and both system motion preferences. The matrix includes Home, Work and
its detail routes, Credentials, Writeups, About, Contact and the two error
pages. The gallery tests verified the shared tokens, avatar, icons and
interactive specimens. The public captures are under
`test-results/redesign-r7/visual/`.

| Surface                    | Finding and revision                                                                                                                                                                                                                                                  |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Home                       | The first render previously waited for room artwork. The revised static SVG layers retain the portrait and wide compositions, the avatar proportions and the same placement of the title and actions. Theme colors now update on the SVG layers with the page tokens. |
| Components and public copy | Reviewed heading rhythm, Ember actions, badges, artwork, room alignment and state copy against the gallery and the approved earlier captures. Page descriptions now identify their own content.                                                                       |
| Credentials print          | The first A4 PDF review found a dark sheet margin in dark mode. The print rules now set the root background to white as well as the body.                                                                                                                             |
| Contact                    | The named dialog, close button, profile link and focus return are visible in the keyboard flows and accessibility tree. The phone view keeps controls within the dialog.                                                                                              |

[Production contact sheet](docs/reports/redesign-r7-public.webp) ·
[Print comparison](docs/reports/redesign-r7-print.webp)

## R8 social preview

The production smoke run fetched the Open Graph and X metadata on Home, Work,
Credentials, Writeups and About. The two card formats point to the same 1200 × 630
PNG, which matched the approved image byte for byte. The avatar remains centered
between the sakura window and the desk props. Hosted platform rendering and
cache verification are part of the launch checklist.

[Approved social artwork](app/opengraph-image.png) · [Launch kit](LAUNCH.md#smoke-checks)
