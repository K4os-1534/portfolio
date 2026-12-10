import { BlogIndex, readSearch } from "@/components/blog/index";
import { publicPosts } from "@/lib/blog/source";
import { sampleMode } from "@/lib/supabase/public";

export const metadata = {
  title: "Intel reports",
  alternates: { canonical: "/blog" },
  robots: { index: !sampleMode() },
};
export default async function Page({ searchParams }: PageProps<"/blog">) {
  const [posts, query] = await Promise.all([publicPosts(), searchParams]);
  return <BlogIndex posts={posts} query={readSearch(query.q)} />;
}
