import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { MDXRemote } from "next-mdx-remote/rsc";
import { format } from "date-fns";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Clock, Calendar, Tag, Shield } from "lucide-react";
import { MDXComponents } from "@/components/blog/MDXComponents";
import ReadingProgress from "@/components/blog/ReadingProgress";
import TagBadge from "@/components/shared/TagBadge";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}

const DIFFICULTY_COLOR: Record<string, string> = {
  Easy: "text-green-400 border-green-400/30",
  Medium: "text-yellow-400 border-yellow-400/30",
  Hard: "text-orange-400 border-orange-400/30",
  Insane: "text-red-400 border-red-400/30",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await db.post.findUnique({ where: { slug, type: "writeup" } });
  if (!post) return {};
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
    openGraph: {
      title: post.title,
      description: post.excerpt ?? undefined,
      type: "article",
      publishedTime: post.publishedAt?.toISOString(),
    },
  };
}

export default async function WriteupPostPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;

  const isPreview = preview === "true";
  if (isPreview) {
    const session = await auth();
    if (!session) notFound();
  }

  const post = await db.post.findUnique({
    where: { slug, type: "writeup" },
  });

  if (!post) notFound();
  if (post.status !== "published" && !isPreview) notFound();

  const readTime = `${Math.max(1, Math.ceil(post.content.trim().split(/\s+/).length / 200))} min read`;

  const allPosts = await db.post.findMany({
    where: { type: "writeup", status: "published" },
    orderBy: { publishedAt: "desc" },
    select: { slug: true, title: true },
  });
  const idx = allPosts.findIndex((p) => p.slug === slug);
  const prev = idx < allPosts.length - 1 ? allPosts[idx + 1] : null;
  const next = idx > 0 ? allPosts[idx - 1] : null;

  return (
    <>
      <ReadingProgress />
      <div className="min-h-screen pt-24 pb-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {isPreview && (
            <div className="mb-4 px-3 py-2 rounded bg-yellow-500/10 border border-yellow-500/30 font-mono text-xs text-yellow-400">
              Preview mode — this writeup is not published yet
            </div>
          )}
          <Link
            href="/writeups"
            className="inline-flex items-center gap-1.5 font-mono text-sm text-[#DDDDDD]/50 hover:text-[#CB2957] transition-colors mb-8"
          >
            <ArrowLeft size={14} /> Back to writeups
          </Link>

          <div className="mb-10 pb-8 border-b border-[#1a1a1a]">
            <div className="flex flex-wrap items-center gap-3 mb-4 font-mono text-xs text-[#DDDDDD]/50">
              {post.event && (
                <span className="flex items-center gap-1">
                  <Shield size={11} /> {post.event}
                </span>
              )}
              {post.difficulty && (
                <span className={`px-2 py-0.5 rounded border font-mono text-xs ${DIFFICULTY_COLOR[post.difficulty] ?? "text-[#DDDDDD]/50 border-[#DDDDDD]/20"}`}>
                  {post.difficulty}
                </span>
              )}
              {post.publishedAt && (
                <span className="flex items-center gap-1">
                  <Calendar size={11} /> {format(post.publishedAt, "MMMM d, yyyy")}
                </span>
              )}
              <span>·</span>
              <span className="flex items-center gap-1">
                <Clock size={11} /> {readTime}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-[#EEEEEE] leading-tight mb-4">
              {post.title}
            </h1>
            {post.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <TagBadge key={tag}>{tag}</TagBadge>
                ))}
              </div>
            )}
          </div>

          <article className="prose prose-invert max-w-none">
            <MDXRemote source={post.content} components={MDXComponents as any} />
          </article>

          {post.tags.length > 0 && (
            <div className="mt-12 pt-6 border-t border-[#1a1a1a]">
              <div className="flex items-center gap-2 flex-wrap">
                <Tag size={12} className="text-[#DDDDDD]/40" />
                {post.tags.map((tag) => <TagBadge key={tag}>{tag}</TagBadge>)}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            {prev && (
              <Link href={`/writeups/${prev.slug}`} className="flex-1 card p-4 group hover:border-[#CB2957]/30 transition-all">
                <span className="font-mono text-xs text-[#DDDDDD]/40 flex items-center gap-1">
                  <ArrowLeft size={10} /> Previous
                </span>
                <p className="text-sm text-[#EEEEEE] mt-1 group-hover:text-[#CB2957] transition-colors">{prev.title}</p>
              </Link>
            )}
            {next && (
              <Link href={`/writeups/${next.slug}`} className="flex-1 card p-4 text-right group hover:border-[#CB2957]/30 transition-all">
                <span className="font-mono text-xs text-[#DDDDDD]/40 flex items-center justify-end gap-1">
                  Next <ArrowRight size={10} />
                </span>
                <p className="text-sm text-[#EEEEEE] mt-1 group-hover:text-[#CB2957] transition-colors">{next.title}</p>
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
