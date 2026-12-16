import { allowedWriteupUrl } from "@/lib/site/writeups";

interface LegacyWriteup {
  id: string;
  title: string;
  excerpt: string;
  legacy_url: string | null;
  tags?: string[];
  is_sample?: boolean;
}

export function convertWriteups(rows: readonly LegacyWriteup[], source: string, hosts?: string) {
  const seen = new Set<string>();
  const skipped: { id: string; reason: string }[] = [];
  const cards = rows.flatMap((row) => {
    const path = row.legacy_url;
    const url =
      path && /^\/(?!\/)[^\\\s]+$/.test(path)
        ? allowedWriteupUrl(new URL(path, source).href, hosts)
        : undefined;
    const title = Array.from(row.title.trim()).slice(0, 80).join("");
    const description = Array.from(row.excerpt.trim()).slice(0, 160).join("");
    if (!url || !title || !description || seen.has(url)) {
      skipped.push({
        id: row.id,
        reason: !path
          ? "No legacy URL"
          : seen.has(url ?? "")
            ? "Duplicate article URL"
            : "Invalid article URL or card copy",
      });
      return [];
    }
    seen.add(url);
    return [
      {
        id: row.id,
        title,
        description,
        url,
        tag:
          Array.from(row.tags?.[0]?.trim() ?? "")
            .slice(0, 40)
            .join("") || null,
        motif: "notebook" as const,
        published: false,
        is_sample: row.is_sample ?? false,
        sort_order: seen.size,
      },
    ];
  });
  return { cards, skipped };
}
