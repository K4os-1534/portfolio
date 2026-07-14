import type { Metadata } from "next";
import HeroSection from "@/components/home/HeroSection";
import LiveStatsWidget from "@/components/home/LiveStatsWidget";
import TimelinePreview from "@/components/home/TimelinePreview";
import BlogPreview from "@/components/home/BlogPreview";
import CurrentlyStudying from "@/components/home/CurrentlyStudying";
import { getStats } from "@/lib/stats";
import { getAllPosts } from "@/lib/mdx";

// Use try/catch for DB since it may not be available in dev without a DB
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

async function getStudyingText() {
  try {
    const { db } = await import("@/lib/db");
    const config = await db.siteConfig.findUnique({
      where: { key: "currently_studying" },
    });
    return config?.value ?? null;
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
  const [stats, timelineEntries, studyingText] = await Promise.all([
    getStats(),
    getTimelineEntries(),
    getStudyingText(),
  ]);
  const posts = getAllPosts("blog").slice(0, 3);

  return (
    <>
      <HeroSection />
      <LiveStatsWidget stats={stats} />
      <TimelinePreview entries={timelineEntries} />
      <BlogPreview posts={posts} />
      <CurrentlyStudying text={studyingText} />
    </>
  );
}
