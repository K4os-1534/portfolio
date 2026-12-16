# Owner content handoff

Use the private admin area to review and publish each collection. Keep the
public identity under the alias **K4os**. Review every attachment for personal
information such as names, home addresses, telephone numbers and embedded
metadata. Keep dates, ranks, affiliations and credential claims tied to
verifiable records.

| Admin screen | What to provide                                                                                                                                                             |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Profile      | A one-line public tagline, a short first-person bio and motivation, a broad location if desired, and the approved avatar if replacing the supplied art.                     |
| Certificates | Exact credential name and issuer, issue date, and the credential-specific HTTPS verification URL. For images, supply a reviewed PNG, JPEG or WebP and descriptive alt text. |
| CTF events   | Event name and year, optional public team name, platform and confirmed rank. Link to an approved existing writeup when available.                                           |
| Tools        | Name, slug, one-sentence purpose, language, status, feature list, short usage example, requirements, an approved repository URL and optionally public demo media.           |
| Campaigns    | Project title and slug, objective, approach, outcome, impact and lessons. Pick the related tools and writeups in the editor and supply any approved public references.      |
| Skills       | Plain-language skill, level and a brief evidence note backed by a project or artifact.                                                                                      |
| Writeups     | Exact HTTPS article URL on an approved host, title up to 80 characters, description up to 160, optional tag up to 40, and an optional reviewed cover.                       |
| Links        | Approved GitHub, Hack The Box, TryHackMe, LinkedIn and Discord URLs. For an email link, enter the local part and domain as separate fragments as described in the README.   |
| CV           | A reviewed PDF up to 5 MiB. Upload it as a private version and publish it from the CV screen after review.                                                                  |

Clear the **Sample content** checkbox only on records that represent reviewed
owner content. Use the [sample inventory](SAMPLES-REPORT.md) to find fixtures.
The dashboard’s hide action moves flagged database rows out of public view.
If you hide the sample Profile record, publish the reviewed owner fields there
so Home and About have their intended copy. The bundled sample CV remains
available until an owner CV is selected.

## Artwork handoff

The supplied avatar source is `public/brand/k4os-avatar-source.jpg`.
The layered trace lives in `components/brand/avatar.tsx` and
`components/brand/avatar-paths.ts`. Preserve its linework, face proportions
and independent layers for future animation or a 3D model.

Change the room composition in `components/illustrations/room-art.tsx`.
The window, branch, cup, steam, lamp, plant and monitor have independent
components in `room-props.tsx`. The catalog covers, skill tiles and CPTS artwork
live in `catalog-art.tsx`. Preserve the component slots and view boxes when
replacing art. The optional chat region is already reserved on Home in
`room-scene.tsx`. Review replacements in `/design` and both production layouts.

Use `pnpm design:room` to regenerate the standalone room illustrations and
`node --import tsx scripts/render-brand.tsx` for the favicon and social
artwork. Compare the generated previews with the approved composition before
publishing.
