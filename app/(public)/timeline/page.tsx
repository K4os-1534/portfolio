import type { Metadata } from "next";
import TimelineFeed from "@/components/timeline/TimelineFeed";

export const metadata: Metadata = {
  title: "Timeline",
  description:
    "Chronological log of everything — certifications, blog posts, CTF wins, internships, and milestones on the journey to red team.",
};

export const revalidate = 60

async function getEntries() {
  try {
    const { getCachedTimeline } = await import("@/lib/queries");
    const { docs } = await getCachedTimeline();
    // @ts-ignore
    return docs.map(doc => ({
      ...doc,
      date: doc.date ? new Date(doc.date) : new Date(),
    }));
  } catch {
    return [];
  }
}

export default async function TimelinePage() {
  const entries = await getEntries();

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // Progress Log
          </span>
          <h1 className="text-3xl font-bold text-[#EEEEEE] mt-2">
            Timeline
          </h1>
          <p className="text-[#DDDDDD]/60 text-sm mt-3 leading-relaxed max-w-lg">
            A reverse-chronological record of everything: certifications earned,
            CTFs competed in, posts written, and milestones hit. Filter by
            category.
          </p>
        </div>

        <TimelineFeed entries={entries} />
      </div>
    </div>
  );
}
