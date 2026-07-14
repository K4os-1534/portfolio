import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import LiveStatsWidget from "@/components/home/LiveStatsWidget";
import TimelinePreview from "@/components/home/TimelinePreview";
import BlogPreview from "@/components/home/BlogPreview";
import CurrentlyStudying from "@/components/home/CurrentlyStudying";
import { getStats } from "@/lib/stats";

async function getTimelineEntries() {
  try {
    const { db } = await import("@/lib/db");
    return await db.timelineEntry.findMany({
      orderBy: { date: "desc" },
      take: 4,
    });
  } catch {
    return [];
  }
}

async function getRecentPosts() {
  try {
    const { db } = await import("@/lib/db");
    return await db.post.findMany({
      where: { status: "published" },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: {
        id: true, title: true, slug: true, excerpt: true,
        tags: true, publishedAt: true, type: true, content: true,
      },
    });
  } catch {
    return [];
  }
}

async function getSiteSettings() {
  try {
    const { db } = await import("@/lib/db");
    return await db.siteSettings.findFirst();
  } catch {
    return null;
  }
}

export const metadata: Metadata = {
  title: "0xismxil — Red Team Operator in Training",
  description:
    "Personal cybersecurity portfolio. Documenting the journey through certifications, CTF competitions, writeups, and security research.",
};

export default async function HomePage() {
  const [stats, timelineEntries, posts, settings] = await Promise.all([
    getStats(),
    getTimelineEntries(),
    getRecentPosts(),
    getSiteSettings(),
  ]);

  const studyingText = settings?.currentlyStudying ?? null;

  const blogPosts = posts.map((p) => ({
    ...p,
    readTime: `${Math.max(1, Math.ceil(p.content.trim().split(/\s+/).length / 200))} min read`,
    frontmatter: {
      title: p.title,
      excerpt: p.excerpt ?? "",
      date: p.publishedAt?.toISOString() ?? "",
      tags: p.tags,
    },
  }));

  return (
    <>
      <HeroSection />
      <LiveStatsWidget stats={stats} />
      <TimelinePreview entries={timelineEntries} />
      <BlogPreview posts={blogPosts as any} />
      <CurrentlyStudying text={studyingText} />
    </>
  );
}
