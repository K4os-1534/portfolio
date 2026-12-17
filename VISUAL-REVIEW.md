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

## Golden-hour study revision

The local HTTPS build uses the sample catalog. “See my work” remains the primary
action. Sample labels identify the fixture counts and the PDF. Empty counters
disappear independently. The SVG avatar and its existing eye and blink layers are
unchanged.

### Review and corrections

- **Window and desk, 320–1440 px.** The first tablet composition stretched the
  setting sun. The sample PDF label wrapped at 320 px, and short desktops needed
  a small scroll. I separated the window and desk sizing from the wall, tightened
  the action spacing and reserved room for the desktop footer.
- **Short desktop and portrait desk.** In the [intermediate captures](docs/reports/golden-hour-draft.webp)
  the desk stopped short of the right edge at 1280 × 768, and the two main links
  stacked at 320 px. The desk now has an explicit full width and a separate
  allowance for parallax. A browser test measures both dimensions against the
  room with reduced motion. The narrow layout fits both links on one line.
- **Curtain and petal movement.** The first full-width desk review showed the
  curtain close to the first letter of the heading and a foreground petal passing
  across Credentials at 320 px. I reduced the desktop window scale and placed the
  foreground petals behind the portrait controls. The desk still sits behind
  those petals.
- **WebKit.** Even with an explicit width, the height limit reduced the desk
  from 1120 to 1080 px at 1280 × 768 and from 512 to 481 px at 768 × 1024.
  Matching the minimum width to the intended width fixed both. The
  [WebKit comparison](docs/reports/golden-hour-webkit.webp) shows the initial
  gap at top left, then the corrected desk with motion off and on. The right
  column shows both corrected tablet views.

### Final review

The [room and motion sheet](docs/reports/golden-hour-room.webp) pairs the light
and dark themes at 1440, 1920, 390, 768, 320, 1280 and 1024 px. The last row
shows three moments from the same 1280 px dark session.

- **Composition and light.** Ready. The avatar has a clear silhouette between
  the sunset and shelf. The window keeps a round sun, the wall catches warm
  light from the upper left and the lamp lights the keyboard. The ink outlines,
  paper grain and warm shadows carry through from peach daylight to plum dusk.
  The [social card](app/opengraph-image.png) keeps the same framing.
- **Portrait.** Ready. The phone layout drops the shelf and open notebook and
  moves the monitor to the center. At 320 px the keyboard and the cup motif
  lose the most detail. Their silhouettes remain distinct and the actions
  and sample label stay readable.
- **Motion.** Ready. The wind moves the branch, curtain, bell, leaves and
  steam. Loose petals flutter on separate paths, including two that drift
  from the window and one that briefly settles near the books. The static
  scene keeps the flowering branch and loses the loose petals.

### Verification

The production build, type checks, lint, formatting, generated assets and
132 unit tests passed. The eight scene variants, original avatar and two grain
tiles total 53,660 of 150,000 gzipped bytes.

Across local HTTPS runs, 100 distinct Playwright checks passed in the illustration,
motion, public page and axe suites. The 16 extra viewport and theme combinations
run in Chromium only. I resumed interrupted runs in smaller groups and repeated
21 Home checks across Chromium, Firefox and WebKit after the final width fix.
The WebKit desk filled the room at 320, 768, 1280 and 1440 px with both motion
preferences. Screenshot capture alone triggered WebKit’s inline stylesheet
warning. The browser checks passed with the site's existing CSP unchanged.

## Minimal study

This revision supersedes the room and stat chips above. The owner asked for
the badges to be removed completely. The avatar artwork remains unchanged.

### First review

The [window comparison](docs/reports/minimal-study-window.webp) shows the first
pass on the left and the revision on the right at 1440 px in dark mode and
390 px in light mode. The mountain haze ended in a visible horizontal line,
the moving light had a hard edge on the wall and the phone crop hid too much
of the branch. I extended the mist to the sill, feathered the sunlight, moved
the sun slightly behind the ridge and lowered the portrait branch.

### Final review

The [final comparison](docs/reports/minimal-study.webp) pairs light and dark
layouts at 1440, 1920, 390, 768, 320, 1280 and 1024 px. The bottom row shows
three frames from one 1280 px dark session.

- **Composition.** Ready. The bare wall leaves the original avatar, name and
  primary action in focus. The desk has one plant, a mug, a monitor and a lamp.
  The monitor echoes the window's hills in muted colors. Both use the room's
  warm ink outlines, grain and upper-left light. The [share image](app/opengraph-image.png)
  uses the same pared-down artwork.
- **Portrait.** Ready. At 320 px the tiny blossom on the mug is the least
  distinct detail. The mug silhouette still reads, the two actions fit on one
  line and the CV retains its sample label.
- **Motion.** Ready. Six petals drift over 16–23 seconds each. Portrait and
  low-performance layouts use three. The branch and steam still respond to
  the same breeze. With motion off the shapes and lighting stand on their own.

### Verification

The production build, TypeScript, ESLint, Prettier, generated asset checks
and 132 unit tests passed. The eight scene variants, avatar and grain tiles
total 41,662 of 150,000 gzipped bytes.

All 33 focused Home checks passed across Chromium, Firefox and WebKit,
including axe in both themes, reduced motion, no JavaScript, petal timing,
desk coverage and the absence of stat badges. The default local database
still has the pre-redesign schema. The additional Chromium integration test
passed on the isolated v2 Supabase copy at port 55321. The badges stayed
absent with published records and after a visibility change.

## Interactive study lighting

### First review and fixes

The wall and lettering faded through similar colors during a theme change.
The heading, tagline and CV label now switch ink together at 280 ms, halfway
through the wall transition. Clipping the sun to the skyline keeps it behind
the hills at dusk. A numeric SVG fallback also avoids a Firefox parsing error.
The first pass had too much grain across the wall, so I reduced it.

On a phone, invisible padding around the introduction intercepted taps on
the lamp. Only the content receives pointer events there now. I also corrected
the focus ring so its edge stays visible against both the desk and the glow.

### Final review

- **Composition and lighting.** Ready. The [room comparison](docs/reports/study-lighting.webp)
  covers 320, 390, 768, 1024, 1280, 1440 and 1920 px in both themes before
  the wall revision below. At dusk the lamp lights the desk,
  mug and edge of the display. The open wall keeps the avatar and name in focus.
- **Transitions and controls.** Ready. The [interaction frames](docs/reports/study-interactions.webp)
  show the change to dusk at 0, 160, 365 and 610 ms and the return to daylight
  at 160 and 365 ms. The text reads clearly in the sampled frames. The lamp
  warms up after the room starts to darken. The same sheet shows manual lamp
  overrides, keyboard focus, the theme indicator, navigation underline,
  button press and CV hover.
- **Motion.** Ready. Frame comparisons show the cursor response, a glance
  toward a petal, the blink as the lamp comes on and a second blink. The
  original avatar art is unchanged. One desktop petal settles on the desk
  and lifts again while the steam changes shape. Phones and slower devices
  keep three petals and omit the landing.
- **Portrait and reduced motion.** Ready. The [390 × 844 phone captures](docs/reports/study-phones.webp)
  show WebKit, Firefox and Chromium from left to right with reduced motion.
  The lamp starts off in daylight and on at dusk in all three. The weakest
  detail is the faint monitor reflection at 320 px. Keeping it subtle leaves
  the light pool and the bulb as the clearest cues for the lamp's state.

### Verification

The local HTTPS production build passed 39 Home checks across Chromium,
Firefox and WebKit. These include axe in both themes, keyboard and touch
operation of the lamp, system theme changes, motion controls, the static
page without JavaScript and the small-screen layout. The separate Chromium
preferences run passed all 13 checks.

TypeScript, ESLint, Prettier, the generated room and brand checks, and all
132 unit tests passed. The eight room SVGs, avatar and two grain tiles total
44,127 of 150,000 gzipped bytes. The brand source and exported avatar have
no changes.

### Wall revision

The [updated room artwork](docs/reports/study-clear-wall.webp) shows the wide
and portrait exports in both themes after removal of the sakura shadow.
The branch and blossoms remain in the window. The wall below it is clear,
and the desk shadows and lamp lighting are unchanged. The refreshed room
assets, avatar and grain total 43,299 of 150,000 gzipped bytes.

## Site-wide polish

### First review and revisions

At 390 and 1440 px the original About background still ended in a visible
rectangle in dark mode. The final wash fades to transparent before the edge.
The desktop heading now lines up with Work and Blog. The heading font keeps
Fraunces with its softness increased from 60 to 90. This kept the familiar
serif silhouette without loading another font.

A separate 320 px review caught a long command expanding the tool detail
page beyond the right edge. The usage section now fits the available column
and wraps long lines. The copy action still uses the unmodified command.

### Page review

- [Desktop pages](docs/reports/polish-desktop.webp) show both palettes,
  including the padded logo hover. The sun or moon sits beside the CV
  action. Petals remain inside the room. Projects retain a larger cover
  while Tools and Blog share the same three-column grid.
- [Phone pages](docs/reports/polish-mobile.webp) show the 390 px layout,
  menu, About profile, credentials, listings and both detail pages.
  The return link sits before the title and keeps its label beside the arrow.
  The tool status and sample labels can move above the action on the
  narrowest displays. This keeps the action large enough to tap.
- [Loading and empty results](docs/reports/polish-feedback.webp) show
  navigation held open by delaying the credentials response, then a search
  with no matches. The ring sits at the viewport center above a 40% tint
  and 5 px blur. The 180 ms delay avoids flashing it on quick visits.
- Also inspected the public views at 320, 768 and 1920 px in both themes.
  The sparsest view is Blog with one sample article at desktop widths.
  Keeping a normal column width leaves space for more posts without
  stretching a single cover across the page.
- [Narrow tool page](docs/reports/polish-command.webp) shows the 320 px
  command layout. The clipboard test checks that wrapping leaves the
  original command intact.
- [Five-point skill](docs/reports/polish-confidence.webp) shows a published
  level-five record from the local database. All five dots fill and the
  label reads “Proficient”. The accessible text also gives the score.
- [Admin desktop](docs/reports/polish-admin.webp) and
  [admin phone](docs/reports/polish-admin-mobile.webp) show the dashboard,
  Blog preview, Tools and Skills in both themes. The editors omit Language
  and Tactic and the Confidence input accepts values from one to five.
- [Empty Work and Credentials](docs/reports/polish-empty.webp) show the
  result of hiding the sample collection in an isolated database. The
  footer stays at the bottom on short pages.

### Regression coverage

- The theme tests now exercise initial system selection and two-way switching.
  Motion tests cover the Home pause control, system reduced motion and the
  absence of petals elsewhere. Cards, back navigation, external links, cursor
  states and the legacy Blog redirects have dedicated assertions.
- The public suite passed 241 cases initially. WebKit timed out in one
  desktop hover case, which passed with the other 11 focused checks in a
  single-worker rerun. There were 34 browser-specific skips. The rerun also
  checked the 320 px tool page across Chromium, Firefox and WebKit.
- All five design gallery checks, 11 public database checks and 11 admin
  tests passed. The Blog reordering test now centers the target row after
  reload so a restored scroll position cannot put it outside the viewport.
  It verifies the saved order after a reload as well as keyboard ordering.
- The production build, type check, ESLint, formatting and all 133 unit
  tests passed. Room assets, avatar and grain match the generated files
  and total 43,299 gzip bytes of the 150,000 byte budget. The dependency
  audit and both Gitleaks scans reported no findings.
- Schema and seed checks passed. The local role tests covered 11 tables
  and three buckets for all five tested identities. The backup restored
  all 11 tables and two byte-identical files on an empty local database.
  No hosted data was changed. See [launch notes](LAUNCH.md) before applying
  the migration that removes the two unused columns.
- A final production build passed 36 illustration and motion cases across
  Chromium, Firefox and WebKit. Its 35 browser assets contained none of
  the disposable server secrets.

### Mobile performance

The first five-page Lighthouse run overlapped other checks. Home, Work and
Credentials missed the performance budget at 75, 93 and 91 respectively.
Work passed on its own. Home still took 3.84 s for the largest paint in
the isolated run. The room now sends the central content before the
decorative layers. I reviewed the result in both themes at 390 and 1440 px.
The avatar, heading, lamp and actions kept their positions.

These are the latest local three-run medians for each page, including
focused reruns. All pages reached 100 for accessibility, best practices and
SEO. The configured thresholds are unchanged.

| Page        | Performance | Largest contentful paint | Cumulative layout shift |
| ----------- | ----------: | -----------------------: | ----------------------: |
| Home        |          95 |                  1.398 s |                 0.00061 |
| Work        |          97 |                  1.227 s |                       0 |
| About       |          95 |                  1.177 s |                 0.00775 |
| Credentials |          98 |                  1.031 s |                 0.01473 |
| Blog        |          99 |                  1.216 s |                       0 |
