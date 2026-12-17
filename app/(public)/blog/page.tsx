import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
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
      {writeups.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {writeups.map((card) => (
            <li key={card.id} data-scroll-reveal>
              <WriteupCard
                {...card}
                cover={publicMedia(card.cover_path)}
                sample={card.is_sample && showSampleBadges()}
              />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title="Nothing published yet.">
          <ButtonLink href={channels.blog} variant="secondary">
            Visit the blog
          </ButtonLink>
        </EmptyState>
      )}
    </section>
  );
}
