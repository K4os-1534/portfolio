import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { format } from "date-fns";
import Link from "next/link";
import { ArrowLeft, Clock, Calendar, Shield } from "lucide-react";
import { getPostBySlug, getAllPosts } from "@/lib/mdx";
import { MDXComponents } from "@/components/blog/MDXComponents";
import ReadingProgress from "@/components/blog/ReadingProgress";
import TagBadge from "@/components/shared/TagBadge";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts("writeups");
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug("writeups", slug);
  if (!post) return {};
  return {
    title: post.frontmatter.title,
    description: post.frontmatter.excerpt,
  };
}

const DIFFICULTY_MAP: Record<string, string> = {
  easy: "text-emerald-400 border-emerald-400/30 bg-emerald-400/10",
  medium: "text-amber-400 border-amber-400/30 bg-amber-400/10",
  hard: "text-red-400 border-red-400/30 bg-red-400/10",
  insane: "text-purple-400 border-purple-400/30 bg-purple-400/10",
};

export default async function WriteupPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug("writeups", slug);
  if (!post) notFound();

  const { frontmatter } = post;

  return (
    <>
      <ReadingProgress />
      <div className="min-h-screen pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            href="/writeups"
            className="inline-flex items-center gap-1.5 font-mono text-sm text-[#DDDDDD]/50 hover:text-[#CB2957] transition-colors mb-8"
          >
            <ArrowLeft size={14} />
            Back to writeups
          </Link>

          <div className="mb-10 pb-8 border-b border-[#1a1a1a]">
            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              {frontmatter.difficulty && (
                <span
                  className={`font-mono text-xs px-2 py-0.5 rounded border ${
                    DIFFICULTY_MAP[frontmatter.difficulty.toLowerCase()] ??
                    "text-[#DDDDDD]/60 border-[#1a1a1a]"
                  }`}
                >
                  {frontmatter.difficulty}
                </span>
              )}
              {frontmatter.event && (
                <span className="flex items-center gap-1 font-mono text-xs text-[#DDDDDD]/50">
                  <Shield size={10} />
                  {frontmatter.event}
                </span>
              )}
              <span className="flex items-center gap-1 font-mono text-xs text-[#DDDDDD]/50">
                <Calendar size={10} />
                {format(new Date(frontmatter.date), "MMMM d, yyyy")}
              </span>
              <span className="flex items-center gap-1 font-mono text-xs text-[#DDDDDD]/50">
                <Clock size={10} />
                {post.readTime}
              </span>
            </div>

            <h1 className="text-3xl font-bold text-[#EEEEEE] leading-tight mb-4">
              {frontmatter.title}
            </h1>

            {/* Category tags */}
            {frontmatter.category && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {frontmatter.category.map((cat) => (
                  <span
                    key={cat}
                    className="font-mono text-xs px-2 py-0.5 rounded border border-purple-400/30 bg-purple-400/10 text-purple-400"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            )}

            {frontmatter.tags && (
              <div className="flex flex-wrap gap-1.5">
                {frontmatter.tags.map((tag) => (
                  <TagBadge key={tag}>{tag}</TagBadge>
                ))}
              </div>
            )}
          </div>

          <article className="prose prose-invert max-w-none">
            <MDXRemote source={post.content} components={MDXComponents as any} />
          </article>
        </div>
      </div>
    </>
  );
}
