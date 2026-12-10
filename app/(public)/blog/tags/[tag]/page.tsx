import { notFound } from "next/navigation";
import { BlogIndex, readSearch } from "@/components/blog/index";
import { publicPosts } from "@/lib/blog/source";
import { postTags } from "@/lib/blog/posts";

export async function generateMetadata({ params }: PageProps<"/blog/tags/[tag]">) {
  const { tag } = await params;
  return {
    title: "Intel report tags",
    alternates: { canonical: "/blog/tags/" + encodeURIComponent(tag) },
    robots: { index: false },
  };
}

export default async function Page({ params, searchParams }: PageProps<"/blog/tags/[tag]">) {
  const [posts, { tag }, query] = await Promise.all([publicPosts(), params, searchParams]);
  if (!postTags(posts).some(([slug]) => slug === tag)) notFound();
  return <BlogIndex posts={posts} tag={tag} query={readSearch(query.q)} />;
}
