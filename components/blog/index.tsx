import Link from "next/link";
import { filterPosts, postDate, postTags, type BlogPost } from "@/lib/blog/posts";
import { Button } from "@/components/ui/button";

export function BlogIndex({
  posts,
  tag = "",
  query = "",
}: {
  posts: BlogPost[];
  tag?: string;
  query?: string;
}) {
  const tags = postTags(posts);
  const label = tags.find(([slug]) => slug === tag)?.[1];
  const matches = filterPosts(posts, tag, query);
  return (
    <div className="flex max-w-[48rem] flex-col gap-6">
      <h1 className="font-serif text-4xl">
        {label ? "Intel reports tagged " + label : "Intel reports"}
      </h1>
      <form
        action={tag ? "/blog/tags/" + encodeURIComponent(tag) : "/blog"}
        role="search"
        className="flex flex-wrap items-end gap-2"
      >
        <label className="flex grow flex-col gap-1">
          Search reports
          <input
            name="q"
            type="search"
            defaultValue={query}
            maxLength={120}
            className="min-h-12 rounded-sm border border-line-strong bg-surface px-3"
          />
        </label>
        <Button type="submit">Search</Button>
      </form>
      <nav aria-label="Report tags" className="flex flex-wrap gap-x-4">
        <Link
          className="inline-flex tab-target items-center underline"
          href={query ? "/blog?q=" + encodeURIComponent(query) : "/blog"}
          aria-current={!tag ? "page" : undefined}
        >
          All reports
        </Link>
        {tags.map(([slug, name]) => (
          <Link
            className="inline-flex tab-target items-center underline"
            key={slug}
            href={
              "/blog/tags/" +
              encodeURIComponent(slug) +
              (query ? "?q=" + encodeURIComponent(query) : "")
            }
            aria-current={slug === tag ? "page" : undefined}
          >
            {name}
          </Link>
        ))}
      </nav>
      {matches.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {matches.map((post) => (
            <li
              key={post.slug}
              className="rounded-md border border-line bg-surface p-4 wrap-anywhere"
            >
              <p className="text-sm text-ink-muted">
                {post.is_sample !== false ? "SAMPLE · " : ""}
                <time dateTime={post.published_at}>{postDate(post)}</time> · {post.reading_time} min
                read
              </p>
              <h2 className="mt-2 font-serif text-xl">
                <Link
                  className="inline-flex tab-target items-center underline"
                  href={"/blog/" + post.slug}
                >
                  {post.title}
                </Link>
              </h2>
              <p className="mt-1">{post.excerpt}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p>
          {query ? "No reports match your search." : "No reports have been published here yet."}
        </p>
      )}
    </div>
  );
}

export function readSearch(query: string | string[] | undefined) {
  return typeof query === "string" ? query.trim().slice(0, 120) : "";
}
