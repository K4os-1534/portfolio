import { adminLink } from "@/lib/admin/config";
import type { AdminClient } from "@/lib/admin/content";
import { entities, entityLabels, entityOf, type Entity } from "@/lib/admin/forms";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { EmptyState } from "@/components/ui/feedback";
import { Icon, type IconName } from "@/components/ui/icon";
import { HideSamples } from "./hide-samples";

const icons: Record<Entity, IconName> = {
  profile: "about",
  skills: "terminal",
  certifications: "award",
  ctf_events: "network",
  tools: "work",
  campaigns: "lens",
  blog_cards: "book",
  links: "external",
};

export async function Dashboard({ client, area }: { client: AdminClient; area: string }) {
  const [counts, audit] = await Promise.all([
    Promise.all(
      entities.map(async (entity) => {
        const options = { head: true, count: "exact" } as const;
        const publicRows = () =>
          entity === "blog_cards"
            ? client.from("blog_cards").select("id", options).eq("published", true)
            : client.from(entity).select("id", options).eq("is_public", true);
        const [total, live, samples] = await Promise.all([
          client.from(entity).select("id", options),
          publicRows(),
          publicRows().eq("is_sample", true),
        ]);
        if (total.error || live.error || samples.error)
          throw new Error("Unable to load dashboard counts.");
        return {
          entity,
          total: total.count ?? 0,
          live: live.count ?? 0,
          samples: samples.count ?? 0,
        };
      }),
    ),
    client
      .from("audit_log")
      .select("id,occurred_at,operation,table_name")
      .order("id", { ascending: false })
      .limit(5),
  ]);
  if (audit.error) throw new Error("Unable to load recent changes.");
  const publishedSamples = counts.reduce((sum, item) => sum + item.samples, 0);

  return (
    <div className="flex flex-col gap-8">
      <Card className="border-line-strong bg-surface-raised">
        <Card.Header>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle as="h2">Sample content</CardTitle>
            <Chip tone="ember">{publishedSamples} published</Chip>
          </div>
        </Card.Header>
        <Card.Body>
          <p>Hide every published sample and keep it available in the editors as a draft.</p>
        </Card.Body>
        <Card.Footer>
          <HideSamples published={publishedSamples} />
        </Card.Footer>
      </Card>
      <section aria-labelledby="catalogue-overview" className="flex flex-col gap-4">
        <h2 id="catalogue-overview" className="font-serif text-2xl">
          Content overview
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {counts.map(({ entity, total, live }) => (
            <Card key={entity} interactive>
              <Card.Header className="flex-row items-center gap-2 lg:flex-col lg:items-start">
                <Icon name={icons[entity]} className="size-6 text-ember-ink" />
                <CardTitle>{entityLabels[entity]}</CardTitle>
              </Card.Header>
              <Card.Body className="flex-row flex-wrap items-end justify-between pb-5 sm:pb-6 lg:flex-col lg:items-stretch">
                <dl className="grid flex-1 grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-ink-muted">Published</dt>
                    <dd className="font-serif text-xl">{live}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Drafts</dt>
                    <dd className="font-serif text-xl">{total - live}</dd>
                  </div>
                </dl>
                <ButtonLink
                  href={adminLink(area, entity)}
                  variant="secondary"
                  size="sm"
                  aria-label={`Manage ${entityLabels[entity]}`}
                >
                  Manage
                </ButtonLink>
              </Card.Body>
            </Card>
          ))}
        </div>
      </section>
      <Card>
        <Card.Header>
          <CardTitle as="h2">Recent changes</CardTitle>
        </Card.Header>
        <Card.Body>
          {audit.data.length ? (
            <ul className="divide-y divide-line">
              {audit.data.map((row) => {
                const entity = entityOf(row.table_name);
                const operation =
                  row.operation === "INSERT"
                    ? "Created"
                    : row.operation === "DELETE"
                      ? "Deleted"
                      : "Updated";
                return (
                  <li
                    key={row.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2"
                  >
                    <span>
                      {operation} ·{" "}
                      {entity ? entityLabels[entity] : row.table_name.replaceAll("_", " ")}
                    </span>
                    <time className="text-sm text-ink-muted" dateTime={row.occurred_at}>
                      {row.occurred_at.slice(0, 10)}
                    </time>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState
              title="No recorded changes"
              description="Saved edits and publication changes will appear here."
            />
          )}
        </Card.Body>
        <Card.Footer>
          <ButtonLink variant="secondary" size="sm" href={adminLink(area, "audit")}>
            Open audit log
          </ButtonLink>
        </Card.Footer>
      </Card>
    </div>
  );
}
