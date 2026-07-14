import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { format } from "date-fns";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, Calendar, Tag } from "lucide-react";
import { getPostBySlug, getAllPosts } from "@/lib/mdx";
import { MDXComponents } from "@/components/blog/MDXComponents";
import ReadingProgress from "@/components/blog/ReadingProgress";
import TagBadge from "@/components/shared/TagBadge";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const posts = getAllPosts("blog");
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug("blog", slug);
  if (!post) return {};

  return {
    title: post.frontmatter.title,
    description: post.frontmatter.excerpt,
    openGraph: {
      title: post.frontmatter.title,
      description: post.frontmatter.excerpt,
      type: "article",
      publishedTime: post.frontmatter.date,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = getPostBySlug("blog", slug);

  if (!post) notFound();

  const allPosts = getAllPosts("blog");
  const idx = allPosts.findIndex((p) => p.slug === slug);
  const prev = idx < allPosts.length - 1 ? allPosts[idx + 1] : null;
  const next = idx > 0 ? allPosts[idx - 1] : null;

  return (
    <>
      <ReadingProgress />
      <div className="min-h-screen pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Back link */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 font-mono text-sm text-[#DDDDDD]/50 hover:text-[#CB2957] transition-colors mb-8"
          >
            <ArrowLeft size={14} />
            Back to blog
          </Link>

          {/* Post header */}
          <div className="mb-10 pb-8 border-b border-[#1a1a1a]">
            <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-xs text-[#DDDDDD]/50">
              <span className="flex items-center gap-1">
                <Calendar size={11} />
                Written on {format(new Date(post.frontmatter.date), "MMMM d, yyyy")}
              </span>
              <span>·</span>
              <span className="flex items-center gap-1">
                <Clock size={11} />
                {post.readTime}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-[#EEEEEE] leading-tight mb-4">
              {post.frontmatter.title}
            </h1>
            {post.frontmatter.tags && (
              <div className="flex flex-wrap gap-1.5">
                {post.frontmatter.tags.map((tag) => (
                  <TagBadge key={tag}>{tag}</TagBadge>
                ))}
              </div>
            )}
          </div>

          {/* MDX Content */}
          <article className="prose prose-invert max-w-none">
            <MDXRemote source={post.content} components={MDXComponents as any} />
          </article>

          {/* Tags footer */}
          {post.frontmatter.tags && (
            <div className="mt-12 pt-6 border-t border-[#1a1a1a]">
              <div className="flex items-center gap-2 flex-wrap">
                <Tag size={12} className="text-[#DDDDDD]/40" />
                {post.frontmatter.tags.map((tag) => (
                  <TagBadge key={tag}>{tag}</TagBadge>
                ))}
              </div>
            </div>
          )}

          {/* Share / navigation */}
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            {prev && (
              <Link
                href={`/blog/${prev.slug}`}
                className="flex-1 card p-4 group hover:border-[#CB2957]/30 transition-all"
              >
                <span className="font-mono text-xs text-[#DDDDDD]/40 flex items-center gap-1">
                  <ArrowLeft size={10} />
                  Previous
                </span>
                <p className="text-sm text-[#EEEEEE] mt-1 group-hover:text-[#CB2957] transition-colors">
                  {prev.frontmatter.title}
                </p>
              </Link>
            )}
            {next && (
              <Link
                href={`/blog/${next.slug}`}
                className="flex-1 card p-4 text-right group hover:border-[#CB2957]/30 transition-all"
              >
                <span className="font-mono text-xs text-[#DDDDDD]/40 flex items-center justify-end gap-1">
                  Next
                  <ArrowRight size={10} />
                </span>
                <p className="text-sm text-[#EEEEEE] mt-1 group-hover:text-[#CB2957] transition-colors">
                  {next.frontmatter.title}
                </p>
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
