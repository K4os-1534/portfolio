import { EmptyCover } from "@/components/illustrations/catalog-art";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { BlogPosts } from "@/components/sections/blog-posts";
import { WriteupCard } from "@/components/sections/writeup-card";
import { channels } from "@/lib/content/sample-data";
import { getPortfolio, publicMedia } from "@/lib/supabase/public";
import { showSampleBadges } from "@/lib/site/writeups";

export const instant = false;
export const metadata = {
  title: "Blog",
  description: "Read K4os’s cybersecurity articles and lab notes.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const { writeups } = await getPortfolio();
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-serif text-4xl">Blog</h1>
      <BlogPosts
        posts={writeups.map((card) => ({
          id: card.id,
          tag: card.tag?.trim() || null,
          content: (
            <WriteupCard
              {...card}
              cover={publicMedia(card.cover_path)}
              sample={card.is_sample && showSampleBadges()}
            />
          ),
        }))}
      />
      {!writeups.length && (
        <EmptyState art={<EmptyCover scene="pressed" />} title="Nothing published yet.">
          <ButtonLink href={channels.blog} variant="secondary">
            Visit the blog
          </ButtonLink>
        </EmptyState>
      )}
    </section>
  );
}
