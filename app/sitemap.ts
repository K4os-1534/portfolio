import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getPortfolio } from "@/lib/supabase/public";
import { absoluteUrl } from "@/lib/site/config";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const { data, profile } = await getPortfolio();
  return [
    { url: absoluteUrl("/"), lastModified: profile.last_updated || undefined },
    ...["/credentials", "/tools", "/security"].map((path) => ({ url: absoluteUrl(path) })),
    ...data.tools
      .filter((row) => row.is_sample === false)
      .map((row) => ({ url: absoluteUrl("/tools/" + row.slug) })),
    ...data.campaigns
      .filter((row) => row.is_sample === false)
      .map((row) => ({ url: absoluteUrl("/campaigns/" + row.slug) })),
  ];
}
