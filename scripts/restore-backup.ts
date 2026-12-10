import { readFileSync, statSync } from "node:fs";
import { strFromU8, unzipSync } from "fflate";
import { z } from "zod";
import { serviceClient } from "../lib/admin/session";
import { storagePath } from "../lib/site/request";

const buckets = z.enum(["portfolio-public", "portfolio-drafts", "portfolio-cv"]);
const manifestShape = z.object({
  version: z.literal(1),
  data: z.record(z.string(), z.array(z.record(z.string(), z.json()))),
  assets: z
    .array(
      z.object({
        bucket: buckets,
        path: z
          .string()
          .max(512)
          .refine((value) => storagePath.safeParse(value.split("/")).success),
        mime: z.enum([
          "image/png",
          "image/jpeg",
          "image/webp",
          "image/avif",
          "video/mp4",
          "application/pdf",
        ]),
      }),
    )
    .max(1000),
});

async function main() {
  const filename = process.argv[2];
  if (!filename || statSync(filename).size > 72 * 1024 * 1024)
    throw new Error("Supply a portfolio backup ZIP of at most 72 MiB.");
  let total = 0;
  const entries = unzipSync(readFileSync(filename), {
    filter(file) {
      total += file.originalSize;
      if (total > 72 * 1024 * 1024 || file.compression !== 0)
        throw new Error("Invalid portfolio backup archive.");
      return true;
    },
  });
  const manifest = manifestShape.parse(
    JSON.parse(strFromU8(entries["content.json"] ?? new Uint8Array())),
  );
  const uploaded: typeof manifest.assets = [];
  const db = serviceClient();
  try {
    for (const asset of manifest.assets) {
      const bytes = entries["files/" + asset.bucket + "/" + asset.path];
      if (!bytes) throw new Error("An asset is absent from the archive.");
      const { error } = await db.storage
        .from(asset.bucket)
        .upload(asset.path, bytes, { contentType: asset.mime, upsert: false });
      if (error) throw new Error("An asset could not be restored. Check for an existing path.");
      uploaded.push(asset);
    }
    const { error } = await db.rpc("restore_portfolio", { content: manifest.data });
    if (error)
      throw new Error(
        "Could not restore content. The target tables must be empty and use the current schema.",
        { cause: error },
      );
  } catch (error) {
    for (const bucket of buckets.options) {
      const paths = uploaded.filter((asset) => asset.bucket === bucket).map((asset) => asset.path);
      if (paths.length) await db.storage.from(bucket).remove(paths);
    }
    throw error;
  }
  console.log("Restored portfolio records and " + manifest.assets.length + " Storage files.");
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Backup restore failed.");
  process.exitCode = 1;
});
