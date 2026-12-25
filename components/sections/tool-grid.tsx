import { Icon } from "@/components/ui/icon";
import { EmptyCover, ToolCover } from "@/components/illustrations/catalog-art";
import { NavigationFeedback } from "@/components/layout/navigation-feedback";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/feedback";
import { SampleBadge } from "@/components/ui/sample-badge";
import type { PortfolioContent } from "@/lib/content/sample-data";

export function ToolGrid({
  tools,
  badges = true,
}: {
  tools: PortfolioContent["tools"];
  badges?: boolean;
}) {
  return tools.length ? (
    <ul className="grid w-full gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {tools.map((tool) => (
        <Card interactive as="li" key={tool.slug} className="min-w-0 wrap-anywhere">
          <ToolCover kind={tool.slug === "contact-sheet" ? "lens" : "terminal"} />
          <Card.Header className="pt-2 sm:pt-2">
            <CardTitle as="h3">{tool.name}</CardTitle>
          </Card.Header>
          <Card.Body>
            <p className="line-clamp-2 wrap-anywhere">{tool.purpose}</p>
          </Card.Body>
          <Card.Footer>
            <div className="flex flex-wrap items-center gap-2">
              <Chip>{tool.status}</Chip>
              <SampleBadge shown={badges && tool.is_sample !== false} />
            </div>
            <ButtonLink
              data-card-link
              href={`/work/tools/${tool.slug}`}
              variant="secondary"
              iconAfter={<Icon name="arrowRight" className="size-4" />}
              aria-label={`Open ${tool.name}`}
            >
              Open
              <NavigationFeedback label={`${tool.name}`} />
            </ButtonLink>
          </Card.Footer>
        </Card>
      ))}
    </ul>
  ) : (
    <EmptyState art={<EmptyCover scene="vacant" />} title="No tools published yet." />
  );
}
