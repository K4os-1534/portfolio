import { allowedWriteupUrl } from "@/lib/site/writeups";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { PUBLIC_CONTENT_TAG } from "@/lib/supabase/public";
import type { adminSession } from "./session";
import { type AdminRecord, assetFields, entityOf, forms } from "./forms";
import { InputError } from "./request";

export type AdminClient = NonNullable<Awaited<ReturnType<typeof adminSession>>>["client"];
export function invalidatePublic() {
  revalidateTag(PUBLIC_CONTENT_TAG, { expire: 0 });
}

export async function records(
  client: AdminClient,
  entity: NonNullable<ReturnType<typeof entityOf>>,
) {
  const all: AdminRecord[] = [];
  for (let offset = 0; ; offset += 500) {
    const query = client.from(entity).select("*");
    const sorted =
      entity === "certifications" || entity === "blog_cards"
        ? query.order("sort_order").order("id")
        : query.order("updated_at", { ascending: false }).order("id");
    const { data, error } = await sorted.range(offset, offset + 499);
    if (error) throw new Error("Unable to load content.");
    all.push(...(data as AdminRecord[]));
    if (data.length < 500) return all;
  }
}

const action = z
  .object({
    entity: z.string().max(32),
    id: z.guid().optional(),
    updatedAt: z.iso.datetime({ offset: true }).optional(),
    fields: z.unknown().optional(),
  })
  .strict();
export async function mutateContent(client: AdminClient, kind: "save" | "delete", input: unknown) {
  const result = action.safeParse(input);
  if (!result.success) throw new InputError("Invalid record.");
  const { entity, id, updatedAt, fields } = result.data;
  const table = entityOf(entity);
  if (!table) throw new InputError("Unknown content type.");
  if (id && !updatedAt) throw new InputError("The record version is required.");
  if (kind === "delete") {
    if (!id) throw new InputError("Choose a record to delete.");
    const { data, error } = await client
      .from(table)
      .delete()
      .eq("id", id)
      .eq("updated_at", updatedAt!)
      .select("id")
      .maybeSingle();
    if (error) throw new InputError("The record could not be deleted.");
    if (!data) throw new InputError("This record changed. Reload before deleting.", 409);
    invalidatePublic();
    return {};
  }
  const validation = forms[table].safeParse(fields);
  if (!validation.success) {
    const issues = Object.fromEntries(
      validation.error.issues.map((issue) => [String(issue.path[0] ?? "form"), issue.message]),
    );
    return { issues };
  }
  const values = validation.data;
  const privateFields = Object.entries(values).filter(
    ([name, value]) =>
      assetFields.has(name) && typeof value === "string" && value.startsWith("drafts/"),
  );
  if (("published" in values ? values.published : values.is_public) && privateFields.length)
    return {
      issues: Object.fromEntries(
        privateFields.map(([name]) => [
          name,
          "Upload an approved public image before publishing this record.",
        ]),
      ),
    };
  if ("published" in values) {
    const url = allowedWriteupUrl(values.url);
    if (!url) return { issues: { url: "Use an article URL on an approved blog host." } };
    values.url = url;
  }
  const query = id
    ? client.from(table).update(values).eq("id", id).eq("updated_at", updatedAt!)
    : client.from(table).insert(values as never);
  const { data, error } = await query.select("*").maybeSingle();
  if (error?.code === "23505") throw new InputError("A record already uses that identifier.");
  if (error) throw new InputError("The record could not be saved. Check the fields.");
  if (!data) throw new InputError("This record changed. Reload before saving.", 409);
  invalidatePublic();
  return { row: data as AdminRecord };
}
