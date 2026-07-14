import type { Metadata } from "next";
import { getAllPosts } from "@/lib/mdx";
import PostList from "@/components/blog/PostCard";

export const metadata: Metadata = {
  title: "CTF Writeups",
  description:
    "Detailed writeups for CTF challenges and HackTheBox machine walkthroughs.",
};

export default async function WriteupsPage() {
  const posts = await getAllPosts("writeups");

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // Show Your Work
          </span>
          <h1 className="text-3xl font-bold text-[#EEEEEE] mt-2">
            CTF Writeups
          </h1>
          <p className="text-[#DDDDDD]/60 text-sm mt-3 leading-relaxed">
            Detailed solutions for CTF challenges and HackTheBox machines.
            Written to reinforce learning and help others understand the
            methodology, not just the answer.
          </p>
        </div>

        <PostList posts={posts} type="writeups" />
      </div>
    </div>
  );
}
