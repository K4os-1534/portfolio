# Fonts

All four families are self-hosted. The browser never contacts a font CDN, and
builds never download anything: the files below are committed.

| File                                  | Family         | Role                     | Axes / weight                                          | Source                                                                         |
| ------------------------------------- | -------------- | ------------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------ |
| `fraunces-latin-variable.woff2`       | Fraunces       | Headings                 | `wght` 100–900, `opsz` 9–144, `SOFT` 0–100, `WONK` 0–1 | Fontsource `@fontsource-variable/fraunces` 5.3.0, `fraunces-latin-full-normal` |
| `dm-sans-latin-variable.woff2`        | DM Sans        | Body and UI              | `wght` 100–1000                                        | Fontsource `@fontsource-variable/dm-sans` 5.3.0, `dm-sans-latin-wght-normal`   |
| `jetbrains-mono-latin-variable.woff2` | JetBrains Mono | Labels, ids, tags, dates | `wght` 100–800                                         | Fontsource `@fontsource-variable/jetbrains-mono` 5.3.0                         |
| `caveat-latin-400.woff2`              | Caveat         | Rare handwritten notes   | 400                                                    | Fontsource `@fontsource/caveat` 5.3.0                                          |

Licences: all four are under the SIL Open Font License 1.1; the texts are in
`licenses/`. Fraunces is the "full" variable file because the soft and optical
axes are what give headings their character.

## Updating a font

1. Fetch the package into a scratch directory, never into the project:
   `npm pack @fontsource-variable/fraunces@<version>`.
2. Extract it and copy the Latin file you need over the file of the same name.
3. Update the version in the table above and the checksums below.
4. Run `pnpm test`: a test fails if a file is not a WOFF2 or a checksum changed
   without this file being updated.

## Checksums (SHA-256)

```
7e744849028e2219e2aa1bc467dc4032980dc4487c9c3da3010081cd72d3b103  fraunces-latin-variable.woff2
9fea608a947e67020c33cad9a6fe3d60c54119dfb8cff87768a8117a15ed7543  dm-sans-latin-variable.woff2
18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e  jetbrains-mono-latin-variable.woff2
d0b7b931b8980049327e8f8f9ac264617c8200b8422d62e886473d3d9527bad3  caveat-latin-400.woff2
```
