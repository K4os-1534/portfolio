import Link from "next/link";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import { format } from "date-fns";
import type { Post } from "@/lib/mdx";
import TagBadge from "@/components/shared/TagBadge";

interface BlogPreviewProps {
  posts: Post[];
}

export default function BlogPreview({ posts }: BlogPreviewProps) {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-[#1a1a1a]">
      <div className="flex items-end justify-between mb-10">
        <div>
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // Latest Writing
          </span>
          <h2 className="text-2xl font-bold text-[#EEEEEE] mt-2">
            Blog & Writeups
          </h2>
        </div>
        <Link
          href="/blog"
          className="flex items-center gap-1.5 font-mono text-sm text-[#CB2957] hover:text-[#e0305f] transition-colors group"
        >
          All posts
          <ArrowRight
            size={14}
            className="group-hover:translate-x-1 transition-transform"
          />
        </Link>
      </div>

      {posts.length === 0 ? (
        <p className="font-mono text-sm text-[#DDDDDD]/40">
          No posts published yet. Check back soon.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {posts.map((post, i) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="card p-5 group hover:border-[#CB2957]/30 transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="font-mono text-xs text-[#DDDDDD]/30">
                  #{String(i + 1).padStart(2, "0")}
                </span>
                <div className="flex items-center gap-2 text-[#DDDDDD]/40">
                  <span className="flex items-center gap-1 font-mono text-xs">
                    <Calendar size={10} />
                    {format(new Date(post.frontmatter.date), "MMM d, yyyy")}
                  </span>
                </div>
              </div>

              <h3 className="text-[#EEEEEE] font-semibold text-sm leading-snug mb-2 group-hover:text-[#CB2957] transition-colors">
                {post.frontmatter.title}
              </h3>

              {post.frontmatter.excerpt && (
                <p className="text-[#DDDDDD]/60 text-xs leading-relaxed line-clamp-3 mb-4">
                  {post.frontmatter.excerpt}
                </p>
              )}

              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1">
                  {post.frontmatter.tags?.slice(0, 2).map((tag) => (
                    <TagBadge key={tag}>{tag}</TagBadge>
                  ))}
                </div>
                <span className="flex items-center gap-1 font-mono text-xs text-[#DDDDDD]/40">
                  <Clock size={10} />
                  {post.readTime}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
