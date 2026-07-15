"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Calendar, Search, ExternalLink } from "lucide-react";
import TagBadge from "@/components/shared/TagBadge";

const TAG_FILTERS = ["red-team", "ctf", "writeup", "tool", "career", "learning"];

interface PostData {
  slug: string;
  externalUrl: string;
  frontmatter: {
    title: string;
    excerpt?: string;
    date: string;
    tags?: string[];
  };
}

interface PostListProps {
  posts: PostData[];
  type: "blog" | "writeups";
}

export default function PostList({ posts, type }: PostListProps) {
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState("all");

  const filtered = posts.filter((p) => {
    const matchSearch =
      search === "" ||
      p.frontmatter.title.toLowerCase().includes(search.toLowerCase()) ||
      p.frontmatter.excerpt?.toLowerCase().includes(search.toLowerCase());
    const matchTag =
      activeTag === "all" || p.frontmatter.tags?.includes(activeTag);
    return matchSearch && matchTag;
  });

  return (
    <div>
      {/* Search + filters */}
      <div className="space-y-4 mb-10">
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#DDDDDD]/40"
          />
          <input
            type="text"
            placeholder="Search posts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#0d0d0d] border border-[#1a1a1a] rounded px-3 py-2.5 pl-9 font-mono text-sm text-[#DDDDDD] placeholder-[#DDDDDD]/30 focus:border-[#CB2957]/50 focus:outline-none transition-colors"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTag("all")}
            className={`font-mono text-xs px-3 py-1.5 rounded border transition-all ${
              activeTag === "all"
                ? "border-[#CB2957] bg-[#CB2957]/15 text-[#CB2957]"
                : "border-[#1a1a1a] text-[#DDDDDD]/50 hover:border-[#CB2957]/30"
            }`}
          >
            [all]
          </button>
          {TAG_FILTERS.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(tag)}
              className={`font-mono text-xs px-3 py-1.5 rounded border transition-all ${
                activeTag === tag
                  ? "border-[#CB2957] bg-[#CB2957]/15 text-[#CB2957]"
                  : "border-[#1a1a1a] text-[#DDDDDD]/50 hover:border-[#CB2957]/30"
              }`}
            >
              [{tag}]
            </button>
          ))}
        </div>
      </div>

      {/* Post list */}
      {filtered.length === 0 ? (
        <div className="text-center py-20">
          <p className="font-mono text-sm text-[#DDDDDD]/40">
            {search ? `No posts matching "${search}"` : "No posts published yet. Check back soon."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((post, i) => {
            const id = post.frontmatter.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            return (
            <a
              id={id}
              key={post.slug}
              href={post.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block card p-5 group hover:border-[#CB2957]/30 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-mono text-xs text-[#DDDDDD]/30">
                      #{String(posts.length - i).padStart(2, "0")}
                    </span>
                    {post.frontmatter.date && (
                      <span className="flex items-center gap-1 font-mono text-xs text-[#DDDDDD]/40">
                        <Calendar size={10} />
                        {format(new Date(post.frontmatter.date), "MMM d, yyyy")}
                      </span>
                    )}
                  </div>
                  <h2 className="text-[#EEEEEE] font-semibold group-hover:text-[#CB2957] transition-colors">
                    {post.frontmatter.title}
                  </h2>
                  {post.frontmatter.excerpt && (
                    <p className="text-[#DDDDDD]/50 text-sm mt-1.5 line-clamp-2">
                      {post.frontmatter.excerpt}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-1 mt-3">
                    {post.frontmatter.tags?.slice(0, 4).map((tag) => (
                      <TagBadge key={tag}>{tag}</TagBadge>
                    ))}
                  </div>
                </div>
                <span className="font-mono text-xs text-[#CB2957] opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 mt-1 flex items-center gap-1">
                  <ExternalLink size={10} /> Read →
                </span>
              </div>
            </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
