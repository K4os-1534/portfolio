import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArticleMarkdown } from "@/components/blog/article";
import { ReadingTools, ReportImage } from "@/components/blog/reading";
import { ReportComments } from "@/components/blog/comments";
import { publicPosts } from "@/lib/blog/source";
import { articleUrl, headings, parseArticle } from "@/lib/blog/markdown";
import { commentConfig } from "@/lib/blog/comments";
import { postDate, tagSlug } from "@/lib/blog/posts";
import { absoluteUrl } from "@/lib/site/config";
import { publicMedia } from "@/lib/supabase/public";
import { routeSlug } from "@/lib/site/request";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = (await publicPosts()).find((row) => row.slug === slug);
  if (!post) return {};
  const url = "/blog/" + slug;
  const image = absoluteUrl(url + "/opengraph-image.png");
  return {
    title: post.title,
    description: post.excerpt,
    robots: { index: post.is_sample === false },
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url,
      publishedTime: new Date(post.published_at).toISOString(),
      images: [{ url: image, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [image],
    },
  };
}

export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  if (!routeSlug.safeParse(slug).success) notFound();
  const posts = await publicPosts();
  const index = posts.findIndex((post) => post.slug === slug);
  const post = posts[index];
  if (!post) notFound();
  const previous = posts[index + 1];
  const next = posts[index - 1];
  const toc = headings(parseArticle(post.content_md));
  const related = posts
    .filter(
      (row) =>
        row.slug !== slug &&
        row.tags.some((tag) => post.tags.some((name) => tagSlug(name) === tagSlug(tag))),
    )
    .slice(0, 3);
  const cover = articleUrl(publicMedia(post.cover_path) ?? "", "src");
  const comments = post.is_sample === false ? commentConfig() : undefined;
  return (
    <article data-report-page="" className="max-w-[72ch] min-w-0 wrap-anywhere">
      <header className="mb-6 flex flex-col gap-3">
        <Link href="/blog" className="inline-flex tab-target w-fit items-center underline">
          All intel reports
        </Link>
        <p className="mono-label text-clay-ink">
          {post.is_sample !== false ? "SAMPLE · " : ""}Intel report
        </p>
        <h1 className="font-serif text-4xl">{post.title}</h1>
        <p className="text-lg text-ink-muted">{post.excerpt}</p>
        <p>
          <time dateTime={post.published_at}>{postDate(post)}</time> · {post.reading_time} min read
        </p>
        {post.tags.length > 0 && (
          <nav aria-label="Report tags" className="flex flex-wrap gap-x-4">
            {post.tags.filter(tagSlug).map((tag) => (
              <Link
                key={tag}
                className="inline-flex tab-target items-center underline"
                href={"/blog/tags/" + encodeURIComponent(tagSlug(tag))}
              >
                {tag}
              </Link>
            ))}
          </nav>
        )}
        {cover && <ReportImage src={cover} alt={"Cover for " + post.title} />}
      </header>
      <ReadingTools headings={toc} />
      <div id="report-body" data-prose="">
        <ArticleMarkdown markdown={post.content_md} />
      </div>
      {(next || previous) && (
        <nav aria-label="Adjacent reports" data-report-end="" className="mt-8 flex flex-wrap gap-4">
          {previous && (
            <Link
              className="inline-flex tab-target items-center underline"
              href={"/blog/" + previous.slug}
            >
              Previous: {previous.title}
            </Link>
          )}
          {next && (
            <Link
              className="inline-flex tab-target items-center underline"
              href={"/blog/" + next.slug}
            >
              Next: {next.title}
            </Link>
          )}
        </nav>
      )}
      {related.length > 0 && (
        <section data-report-end="" className="mt-6">
          <h2 className="font-serif text-2xl">Related reports</h2>
          <ul>
            {related.map((row) => (
              <li key={row.slug}>
                <Link
                  className="inline-flex tab-target items-center underline"
                  href={"/blog/" + row.slug}
                >
                  {row.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {comments && <ReportComments config={comments} />}
    </article>
  );
}
