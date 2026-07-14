import type { Metadata } from "next";
import { db } from "@/lib/db";
import PostCard from "@/components/blog/PostCard";

export const metadata: Metadata = {
  title: "Writeups",
  description:
    "CTF writeups and machine walkthroughs covering web exploitation, binary exploitation, reverse engineering, and Active Directory.",
};

export default async function WriteupsPage() {
  const posts = await db.post.findMany({
    where: { type: "writeup", status: "published" },
    orderBy: { publishedAt: "desc" },
    select: {
      id: true, title: true, slug: true, excerpt: true,
      tags: true, publishedAt: true, content: true,
      difficulty: true, event: true,
    },
  });

  const postsWithReadTime = posts.map((p) => ({
    ...p,
    readTime: `${Math.max(1, Math.ceil(p.content.trim().split(/\s+/).length / 200))} min read`,
    frontmatter: {
      title: p.title,
      excerpt: p.excerpt ?? "",
      date: p.publishedAt?.toISOString() ?? "",
      tags: p.tags,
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

        <PostCard posts={postsWithReadTime as any} type="writeups" />
      </div>
    </div>
  );
}
