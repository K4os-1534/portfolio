import Fuse from "fuse.js";
import type { Dossier } from "@/lib/content/sample-data";

export type BlogPost = Dossier["posts"][number];

export function tagSlug(tag: string) {
  return (
    tag
      .normalize("NFKC")
      .toLowerCase()
      .match(/[\p{Letter}\p{Number}]+/gu)
      ?.join("-") ?? ""
  );
}

export function postIsPublic(post: BlogPost, now: number) {
  return (
    (post.status === "published" || post.status === "scheduled") &&
    Date.parse(post.published_at) <= now
  );
}

export function filterPosts(posts: BlogPost[], tag: string, query: string) {
  const filtered = tag
    ? posts.filter((post) => post.tags.some((name) => tagSlug(name) === tag))
    : posts;
  return query
    ? new Fuse(filtered, {
        keys: [{ name: "title", weight: 3 }, { name: "tags", weight: 2 }, "excerpt", "content_md"],
        threshold: 0.3,
        ignoreLocation: true,
      })
        .search(query)
        .map(({ item }) => item)
    : [...filtered].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
}

export function postTags(posts: BlogPost[]) {
  const tags = new Map<string, string>();
  for (const post of posts)
    for (const name of post.tags) {
      const route = tagSlug(name);
      if (route && !tags.has(route)) tags.set(route, name);
    }
  return [...tags].sort(([, a], [, b]) => a.localeCompare(b));
}

export function readingMinutes(text: string) {
  return Math.max(1, Math.ceil((text.match(/[\p{Letter}\p{Number}]+/gu)?.length ?? 0) / 220));
}

export function postDate(post: BlogPost) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(
    new Date(post.source_date ?? post.published_at),
  );
}
