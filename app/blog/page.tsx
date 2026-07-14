import type { Metadata } from "next";
import { getAllPosts } from "@/lib/mdx";
import PostList from "@/components/blog/PostCard";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Writing on red teaming, security research, tools, career development, and the learning journey.",
};

export default async function BlogPage() {
  const posts = await getAllPosts("blog");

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

        <PostList posts={posts} type="blog" />
      </div>
    </div>
  );
}
