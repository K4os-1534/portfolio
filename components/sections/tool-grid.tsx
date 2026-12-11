import { ToolCover } from "@/components/illustrations/catalog-art";
import Link from "next/link";
import { Card, CardMeta, CardTitle } from "@/components/ui/card";
import type { PortfolioContent } from "@/lib/content/sample-data";
export function ToolGrid({ tools }: { tools: PortfolioContent["tools"] }) {
  return tools.length ? (
    <ul className="grid w-full gap-4 sm:grid-cols-2">
      {tools.map((tool) => (
        <Card as="li" key={tool.slug} className="min-w-0">
          <ToolCover kind={tool.slug === "contact-sheet" ? "lens" : "terminal"} />
          <Card.Header>
            <CardMeta>
              {tool.is_sample !== false ? "SAMPLE · " : ""}
              {tool.language}
            </CardMeta>
            <CardTitle as="h2">{tool.name}</CardTitle>
          </Card.Header>
          <Card.Body>
            <p>{tool.purpose}</p>
          </Card.Body>
          <Card.Footer>
            <Link
              href={`/work/tools/${tool.slug}`}
              className="inline-flex tab-target items-center text-ember-ink underline"
            >
              Inspect {tool.name}
            </Link>
          </Card.Footer>
        </Card>
      ))}
    </ul>
  ) : (
    <p>No public tools yet.</p>
  );
}
