import { z } from "zod";
import { getPortfolio } from "@/lib/supabase/public";
import { checkQuery } from "@/lib/site/request";

const input = z.object({
  q: z.string().trim().max(120).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(100),
});
export async function GET(request: Request) {
  const invalid = checkQuery(request, ["q", "limit"]);
  if (invalid) return invalid;
  const parsed = input.safeParse(Object.fromEntries(new URL(request.url).searchParams));
  if (!parsed.success)
    return Response.json({ error: "Invalid search parameters." }, { status: 400 });
  const { data, credentials } = await getPortfolio();
  const entries = [
    ...data.tools.map(({ slug, name, purpose, is_sample }) => ({
      kind: "tool",
      sample: is_sample ?? true,
      title: name,
      summary: purpose,
      href: "/tools/" + slug,
    })),
    ...data.campaigns.map(({ slug, title, objective, is_sample }) => ({
      kind: "campaign",
      sample: is_sample ?? true,
      title,
      summary: objective,
      href: "/campaigns/" + slug,
    })),
    ...data.posts.map(({ slug, title, excerpt, is_sample }) => ({
      kind: "report",
      sample: is_sample ?? true,
      title,
      summary: excerpt,
      href: "/blog/" + slug,
    })),
    ...credentials.map(({ id, name, issuer, image, sample }) => ({
      kind: "credential",
      sample,
      title: name,
      summary: issuer,
      href: "/credentials" + (image ? "#certificate-" + id : ""),
    })),
  ];
  const term = parsed.data.q?.toLowerCase() ?? "";
  return Response.json({
    entries: entries
      .filter(({ title, summary }) => (title + " " + summary).toLowerCase().includes(term))
      .slice(0, parsed.data.limit),
  });
}
