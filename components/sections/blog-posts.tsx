"use client";

import { useState, type ReactNode } from "react";
import { ChipButton } from "@/components/ui/chip";

type Post = { id: string; tag: string | null; content: ReactNode };

export function BlogPosts({ posts }: { posts: Post[] }) {
  const [selected, setSelected] = useState<string | null>(null);
  const tags = new Map<string | null, string>([[null, "All"]]);
  for (const { tag } of posts) {
    if (tag) tags.set(tag.toLowerCase(), tag);
  }
  const active = tags.has(selected) ? selected : null;
  const visible = active ? posts.filter(({ tag }) => tag?.toLowerCase() === active) : posts;

  return (
    <>
      <div
        role="group"
        aria-label="Filter posts by tag"
        data-needs-js
        className="flex flex-wrap gap-3"
      >
        {Array.from(tags, ([key, label]) => (
          <ChipButton
            key={key ?? ""}
            tone="ember"
            className="wrap-anywhere aria-pressed:border aria-pressed:border-current"
            pressed={active === key}
            onClick={() => setSelected(key)}
          >
            {key === "all" ? `#${label}` : label}
          </ChipButton>
        ))}
      </div>
      <span className="sr-only" role="status">
        {visible.length} {visible.length === 1 ? "post" : "posts"}
      </span>
      {visible.length > 0 && (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(({ id, content }) => (
            <li key={id} data-scroll-reveal>
              {content}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
