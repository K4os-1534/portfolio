import { cpts } from "@/lib/content/sample-data";

export interface Credential {
  id: string;
  name: string;
  issuer: string;
  kind: "professional" | "ctf";
  year: number | null;
  platform: string | null;
  event: string | null;
  rank: number | null;
  image: string | null;
  alt: string | null;
  verify: string | null;
  sample: boolean;
}

export function isCpts(row: Credential) {
  return row.kind === "professional" && row.name === cpts.name;
}

export function featuredCpts(rows: readonly Credential[]) {
  return rows.find((row) => isCpts(row) && !row.sample) ?? rows.find(isCpts);
}

export const filterFields = ["year", "platform", "event", "rank"] as const;

export function filterCredentials(
  rows: readonly Credential[],
  filters: Partial<Record<(typeof filterFields)[number], string>>,
  search: string,
  sort: "recent" | "oldest" | "rank",
) {
  const query = search.trim().toLowerCase();
  return rows
    .filter((row) =>
      filterFields.every((field) => !filters[field] || String(row[field]) === filters[field]),
    )
    .filter((row) =>
      [row.name, row.issuer, row.platform, row.event, row.year, row.rank]
        .join(" ")
        .toLowerCase()
        .includes(query),
    )
    .sort((a, b) => {
      const recent = (b.year ?? -Infinity) - (a.year ?? -Infinity);
      const order =
        sort === "oldest"
          ? (a.year ?? Infinity) - (b.year ?? Infinity)
          : sort === "rank"
            ? (a.rank ?? Infinity) - (b.rank ?? Infinity)
            : recent;
      return order || a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
    });
}
