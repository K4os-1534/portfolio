import { MetadataRoute } from "next";


export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://portfolio-k4os.vercel.app";

  const staticPages = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 1 },
    { url: `${siteUrl}/about`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${siteUrl}/timeline`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.9 },
    { url: `${siteUrl}/hall-of-fame`, lastModified: new Date(), changeFrequency: "monthly" as const, priority: 0.8 },
    { url: `${siteUrl}/blog`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.9 },
    { url: `${siteUrl}/writeups`, lastModified: new Date(), changeFrequency: "weekly" as const, priority: 0.9 },
  ];

  let blogPages: MetadataRoute.Sitemap = [];
  let writeupPages: MetadataRoute.Sitemap = [];

  try {
    const { getPayloadClient } = await import("@/lib/payload");
    const payload = await getPayloadClient();
    const { docs: posts } = await payload.find({
      collection: 'posts',
      where: { status: { equals: 'published' } },
      limit: 1000,
    });

    blogPages = posts
      .filter((p) => p.type === "blog")
      .map((p) => ({
        url: `${siteUrl}/blog/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));

    writeupPages = posts
      .filter((p) => p.type === "writeup")
      .map((p) => ({
        url: `${siteUrl}/writeups/${p.slug}`,
        lastModified: p.updatedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));
  } catch {
    // DB unavailable at build time — skip dynamic pages
  }

  return [...staticPages, ...blogPages, ...writeupPages];
}
