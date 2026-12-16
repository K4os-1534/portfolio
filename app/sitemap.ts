import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getPortfolio } from "@/lib/supabase/public";
import { NAVIGATION, absoluteUrl, projectHref, toolHref } from "@/lib/site/config";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const { data, profile } = await getPortfolio();
  return [
    ...NAVIGATION.map(({ href }) => ({
      url: absoluteUrl(href),
      lastModified: href === "/" ? profile.last_updated || undefined : undefined,
    })),
    ...data.tools
      .filter((row) => row.is_sample === false)
      .map((row) => ({ url: absoluteUrl(toolHref(row.slug)) })),
    ...data.campaigns
      .filter((row) => row.is_sample === false)
      .map((row) => ({ url: absoluteUrl(projectHref(row.slug)) })),
  ];
}
