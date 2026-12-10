import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { getPortfolio } from "@/lib/supabase/public";
import { absoluteUrl } from "@/lib/site/config";
import { publicPosts } from "@/lib/blog/source";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const [{ data, profile }, posts] = await Promise.all([getPortfolio(), publicPosts()]);
  const published = posts.filter((row) => row.is_sample === false);
  return [
    { url: absoluteUrl("/"), lastModified: profile.last_updated || undefined },
    ...["/credentials", "/tools", "/security"].map((path) => ({ url: absoluteUrl(path) })),
    ...(published.length ? [{ url: absoluteUrl("/blog") }] : []),
    ...published.map((row) => ({
      url: absoluteUrl("/blog/" + row.slug),
      lastModified: row.published_at,
    })),
    ...data.tools
      .filter((row) => row.is_sample === false)
      .map((row) => ({ url: absoluteUrl("/tools/" + row.slug) })),
    ...data.campaigns
      .filter((row) => row.is_sample === false)
      .map((row) => ({ url: absoluteUrl("/campaigns/" + row.slug) })),
  ];
}
