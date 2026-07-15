import type { Metadata } from "next";
import { getCachedPosts } from "@/lib/queries";
import PostCard from "@/components/blog/PostCard";

export const metadata: Metadata = {
  title: "Writeups",
  description:
    "CTF writeups and machine walkthroughs covering web exploitation, binary exploitation, reverse engineering, and Active Directory.",
};

export const revalidate = 60

export default async function WriteupsPage() {
  const { docs: posts } = await getCachedPosts("writeup");

  const postsForCard = posts.map((p) => ({
    ...p,
    frontmatter: {
      title: p.title,
      excerpt: p.excerpt ?? "",
      date: p.publishedAt ? new Date(p.publishedAt).toISOString() : "",
      tags: p.tags?.map((t: any) => t.tag) || [],
      difficulty: p.difficulty ?? undefined,
      event: p.event ?? undefined,
    },
  }));

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // Technical Documentation
          </span>
          <h1 className="text-3xl font-bold text-[#EEEEEE] mt-2">Writeups</h1>
          <p className="text-[#DDDDDD]/60 text-sm mt-3 leading-relaxed">
            CTF writeups and machine walkthroughs. Detailed attack chains,
            enumeration notes, and lessons learned from Hack The Box, CTF
            competitions, and VulnHub.
          </p>
        </div>

        <PostCard posts={postsForCard as any} type="writeups" />
      </div>
    </div>
  );
}
