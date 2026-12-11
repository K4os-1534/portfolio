# R3 verification report

R3 replaces the interim Home artwork with a golden-hour room and adds the
illustration family to Work, Credentials, Writeups and the development gallery.
The Home rendering uses the original layered avatar.

## Illustration slots

| Surface                | Source and replacement point                                                                                                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Room composition       | `components/illustrations/room-art.tsx` arranges wide and portrait views. Each uses a backdrop and foreground desk, so a replacement can keep the same dimensions and layer order.                                        |
| Room props             | `components/illustrations/room-props.tsx` contains independent sakura, monitor, lamp, plant and cup components. `RoomWindow` composes the window and exterior.                                                            |
| Avatar and future chat | `components/brand/avatar.tsx` is the subject slot. `room-scene.tsx` reserves an empty, hidden lower-right chat slot.                                                                                                      |
| Catalog and badge      | `components/illustrations/catalog-art.tsx` exports two tool covers, the project cover, two skill illustrations, the CPTS illustration and three Writeup motifs. Approved upload covers still take precedence on Writeups. |
| Color and texture      | `styles/tokens.css` defines the room palette for both themes. The pre-rendered paper-grain tile is shared with the rest of the site.                                                                                      |
| Share preview          | `scripts/render-brand.tsx` composites the wide light room with the original avatar. The output is 1200 × 630 px.                                                                                                          |

Tool covers use the lens for the existing Contact Sheet record and a terminal
for the other tools. Skills use the mapping specimen for Reconnaissance and
the evidence specimen for other tactics. The certificate art is a decorative
portfolio illustration of the existing CPTS entry.

To update the room, edit the SVG components and regenerate the artifacts.

```sh
node --import tsx scripts/sync-tokens.ts
pnpm design:room
node --import tsx scripts/render-brand.tsx
pnpm design:room:check
```

## Asset budget

The check is wired into the Foundation workflow. It compares the checked-in
SVGs with fresh renders and counts compressed bytes for every theme, layout
and depth layer, plus the avatar and both grain textures.

| Asset group                   | Gzipped bytes |
| ----------------------------- | ------------: |
| All eight room SVGs           |        11,943 |
| Layered avatar                |         9,144 |
| Both pre-rendered grain tiles |        16,394 |
| Total                         |    **37,481** |
| Budget                        |   **150,000** |

A JavaScript-enabled visit selects two room SVGs for its layout and theme,
about 3 KB gzipped. HTML provides the aspect and height at first paint. The
decorative scene loads after the heading, actions and avatar in the scripted
experience. The same SVGs remain available with JavaScript disabled. The
63,856-byte social image is generated separately and is served to social
clients. All 16 Chromium Home captures requested two theme- and layout-matched
layers after first contentful paint. The measured delay was 186–840 ms in the
loopback runs. At 1440 and 1920 px, the 900 px viewport contained the entire
Home page.

## Browser and build checks

- The production Turbopack build, TypeScript, ESLint, formatting and all
  129 unit tests passed. The package audit reported no known vulnerabilities.
- The full Chromium, Firefox and WebKit run on the revised artwork passed
  192 cases with 34 capability skips and two failures. Firefox timed out on
  the project axe case under concurrent browser load. WebKit reported a
  access-control error for a prefetch during rapid hard navigation in the catalog test. The
  catalog test now follows the navbar links. Both cases passed on the final
  build.
- The 21 final focused Playwright cases passed across all three engines. They
  covered desktop fit, responsive asset selection, palette switching, artwork
  placement, Home and project axe checks, preserved card destinations and the
  no-JavaScript fallback.
- Five development gallery cases passed. All nine live public integration
  checks passed against the isolated Supabase copy, including certificate
  lightbox, clipboard, approved media, CV and Writeup behavior.
- The room asset drift check and the brand generation consistency check passed.
  Logs and captures are stored locally in `test-results/redesign-r3/`.

## Visual review

The [R3 visual review](../../VISUAL-REVIEW.md#r3-room-and-catalog-illustrations)
records the first critique, revisions and the final viewport matrix.

## Phase boundary

This checkpoint is static. The copy and live stats are tracked in R4. The
depth planes, prop groups and avatar layers provide positions for the shared
wind, steam, petals and blink work in R5. Test data, authentication and the
public data model are unchanged.
