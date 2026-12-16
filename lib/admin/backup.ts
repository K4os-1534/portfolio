import { strToU8, zipSync } from "fflate";
import { entities } from "./forms";
import { records, type AdminClient } from "./content";
import { InputError } from "./request";

export const backupBuckets = ["portfolio-public", "portfolio-drafts", "portfolio-cv"] as const;
export async function backup(client: AdminClient) {
  const data: Record<string, unknown> = Object.fromEntries(
    await Promise.all(
      entities.map(async (entity) => [entity, await records(client, entity)] as const),
    ),
  );
  for (const table of ["campaign_tools", "campaign_blog_cards", "cv_versions"] as const) {
    const rows: unknown[] = [];
    for (let offset = 0; ; offset += 500) {
      const query = client.from(table).select("*");
      const sorted =
        table === "cv_versions"
          ? query.order("id")
          : query
              .order("campaign_id")
              .order(table === "campaign_tools" ? "tool_id" : "blog_card_id");
      const { data: batch, error } = await sorted.range(offset, offset + 499);
      if (error) throw new Error("Unable to export content.");
      rows.push(...batch);
      if (batch.length < 500) break;
    }
    data[table] = rows;
  }
  const capacities = { bytes: 0, files: 0 };
  const files: Record<string, Uint8Array> = Object.create(null);
  const assets: { bucket: string; path: string; mime: string }[] = [];
  async function collect(bucket: (typeof backupBuckets)[number], path: string, depth: number) {
    if (depth > 12) throw new InputError("An asset path is too deep for export.");
    const storage = client.storage.from(bucket);
    for (let offset = 0; ; offset += 100) {
      const { data, error } = await storage.list(path, {
        limit: 100,
        offset,
        sortBy: { column: "name", order: "asc" },
      });
      if (error) throw new Error("Unable to list Storage assets.");
      for (const entry of data) {
        if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(entry.name))
          throw new InputError("An asset name cannot be safely packaged.");
        const object = [path, entry.name].filter(Boolean).join("/");
        if (!entry.id) {
          await collect(bucket, object, depth + 1);
          continue;
        }
        const blob = await storage.download(object);
        if (blob.error) throw new Error("Unable to export a Storage object.");
        capacities.bytes += blob.data.size;
        capacities.files++;
        if (capacities.bytes > 64 * 1024 * 1024 || capacities.files > 1000)
          throw new InputError("Backup exceeds the local export limit.", 413);
        files["files/" + bucket + "/" + object] = new Uint8Array(await blob.data.arrayBuffer());
        assets.push({ bucket, path: object, mime: blob.data.type });
      }
      if (data.length < 100) break;
    }
  }
  for (const bucket of backupBuckets) await collect(bucket, "", 0);
  files["content.json"] = strToU8(JSON.stringify({ version: 2, data, assets }, null, 2));
  return zipSync(files, { level: 0 });
}
