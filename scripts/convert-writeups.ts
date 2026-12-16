import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { z } from "zod";
import { serviceClient } from "../lib/admin/session";
import { convertWriteups } from "../lib/content/convert-writeups";

const legacy = z.array(
  z.object({
    id: z.guid(),
    title: z.string(),
    excerpt: z.string(),
    legacy_url: z.string().nullable(),
    tags: z.array(z.string()).optional(),
    is_sample: z.boolean().optional(),
  }),
);

async function main() {
  const args = process.argv.slice(2);
  const directory = args.find((arg) => !arg.startsWith("--"));
  if (!directory || args.some((arg) => arg.startsWith("--") && arg !== "--apply"))
    throw new Error("Supply an archive directory and optionally --apply.");
  const read = async (file: string): Promise<unknown> =>
    JSON.parse(await readFile(join(directory, file), "utf8"));
  const rows = legacy.parse(await read("public.posts.json"));
  const { cards, skipped } = convertWriteups(
    rows,
    process.env.BLOG_SOURCE_URL ?? "https://k4os-1534.github.io/",
  );
  const eligible = new Set(cards.map((card) => card.id));
  const projects = z
    .array(z.object({ campaign_id: z.guid(), post_id: z.guid() }))
    .parse(await read("public.campaign_posts.json"));
  const events = z
    .array(z.object({ id: z.guid(), writeup_post_id: z.guid().nullable() }))
    .parse(await read("public.ctf_events.json"));
  console.log(
    JSON.stringify(
      {
        mode: args.includes("--apply") ? "apply" : "dry-run",
        cards,
        skipped,
        unmatchedProjects: projects.filter((link) => !eligible.has(link.post_id)),
        unmatchedEvents: events.filter(
          ({ writeup_post_id }) => writeup_post_id && !eligible.has(writeup_post_id),
        ),
      },
      null,
      2,
    ),
  );
  if (!args.includes("--apply") || !cards.length) return;
  const db = serviceClient();
  const { error } = await db
    .from("blog_cards")
    .upsert(cards, { onConflict: "id", ignoreDuplicates: true });
  if (error) throw new Error("The cards could not be imported: " + error.message);
  // Apply before the retirement migration to transfer linked records.
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Could not convert legacy writeups.");
  process.exitCode = 1;
});
