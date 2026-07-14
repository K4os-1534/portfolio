import type { Metadata } from "next";
import { db } from "@/lib/db";
import PostCard from "@/components/blog/PostCard";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Writing on red teaming, security research, tools, career development, and the learning journey.",
};

export default async function BlogPage() {
  const posts = await db.post.findMany({
    where: { type: "blog", status: "published" },
    orderBy: { publishedAt: "desc" },
    select: {
      id: true, title: true, slug: true, excerpt: true,
      tags: true, publishedAt: true, content: true,
    },
  });

  // Calculate read time
  const postsWithReadTime = posts.map((p) => ({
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
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // Written in Public
          </span>
          <h1 className="text-3xl font-bold text-[#EEEEEE] mt-2">Blog</h1>
          <p className="text-[#DDDDDD]/60 text-sm mt-3 leading-relaxed">
            Notes on security research, red team techniques, tool usage, and
            career development. Not polished thought leadership — honest
            documentation.
          </p>
        </div>

        <PostCard posts={postsWithReadTime as any} type="blog" />
      </div>
    </div>
  );
}
