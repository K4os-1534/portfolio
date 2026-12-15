import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { SampleBadge } from "@/components/ui/sample-badge";
import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { WriteupMotif } from "@/components/illustrations/catalog-art";
import { channels } from "@/lib/content/sample-data";
import { getPortfolio, publicMedia } from "@/lib/supabase/public";
import { showSampleBadges } from "@/lib/site/writeups";

export const instant = false;
export const metadata = { title: "Writeups", alternates: { canonical: "/writeups" } };

export default async function WriteupsPage() {
  const { writeups } = await getPortfolio();
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-serif text-4xl">Writeups</h1>
      {writeups.length ? (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {writeups.map((card) => {
            const cover = publicMedia(card.cover_path);
            return (
              <li key={card.id} data-scroll-reveal>
                <Card interactive className="h-full">
                  {cover ? (
                    <Image
                      src={cover}
                      alt=""
                      width={400}
                      height={180}
                      unoptimized
                      className="h-32 w-full object-cover"
                    />
                  ) : (
                    <WriteupMotif motif={card.motif} />
                  )}
                  <Card.Header className="pt-2 sm:pt-2">
                    <CardTitle as="h2">{card.title}</CardTitle>
                    <div className="flex flex-wrap gap-2">
                      {card.tag && <Chip>{card.tag}</Chip>}
                      <SampleBadge shown={card.is_sample && showSampleBadges()} />
                    </div>
                  </Card.Header>
                  <Card.Body>
                    <p className="line-clamp-2">{card.description}</p>
                  </Card.Body>
                  <Card.Footer>
                    <ButtonLink
                      href={card.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="secondary"
                      aria-label={`Read on blog: ${card.title} (opens in a new tab)`}
                      iconAfter={<Icon name="external" className="size-4" />}
                    >
                      Read on blog
                    </ButtonLink>
                  </Card.Footer>
                </Card>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          title="No writeups yet"
          description="New writeups will appear here when they’re published."
        >
          <ButtonLink href={channels.blog} variant="secondary">
            Visit the blog
          </ButtonLink>
        </EmptyState>
      )}
    </section>
  );
}
