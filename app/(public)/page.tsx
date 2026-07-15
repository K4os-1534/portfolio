import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import LiveStatsWidget from "@/components/home/LiveStatsWidget";
import TimelinePreview from "@/components/home/TimelinePreview";
import BlogPreview from "@/components/home/BlogPreview";
import CurrentlyStudying from "@/components/home/CurrentlyStudying";
import { getStats } from "@/lib/stats";
import { getCachedCounts, getCachedTimeline, getCachedSiteSettings, getCachedRecentPosts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Home",
  description:
    "Personal cybersecurity portfolio. Documenting the journey through certifications, CTF competitions, writeups, and security research.",
};

export const revalidate = 60

export default async function HomePage() {
  const [
    counts,
    recentPosts,
    recentTimeline,
    siteSettings,
    stats
  ] = await Promise.all([
    getCachedCounts(),
    getCachedRecentPosts(),
    getCachedTimeline(),
    getCachedSiteSettings(),
    getStats(),
  ]);

  const realStats = {
    ...stats,
    htbRank: siteSettings?.htbRank || stats.htbRank,
    htbAcademyRank: siteSettings?.htbAcademyRank || stats.htbAcademyRank,
    thmRank: siteSettings?.thmRank || stats.thmRank,
    totalBlogPosts: counts.blogCount,
    totalWriteups: counts.writeupCount,
    ctfAwards: counts.ctfCount,
  };

  const studyingText = siteSettings?.currentlyStudying ?? null;

  const blogPosts = recentPosts.docs.map((p) => ({
    ...p,
    frontmatter: {
      title: p.title,
      excerpt: p.excerpt ?? "",
      date: p.publishedAt ? new Date(p.publishedAt).toISOString() : "",
      tags: p.tags?.map((t: any) => t.tag) || [],
    },
  }));

  return (
    <>
      <HeroSection />
      <LiveStatsWidget stats={realStats} />
      <TimelinePreview entries={recentTimeline.docs.slice(0, 4)} />
      <BlogPreview posts={blogPosts as any} />
      <CurrentlyStudying text={studyingText} />
    </>
  );
}
