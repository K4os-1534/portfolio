import { connection } from "next/server";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Login, Logout, Mfa } from "@/components/admin/auth";
import { AdminEditor } from "@/components/admin/editor";
import { BackupDownload, CvVersions } from "@/components/admin/maintenance";
import { adminArea, adminLink, adminScreens } from "@/lib/admin/config";
import { adminSession } from "@/lib/admin/session";
import { entities, entityLabels, entityOf } from "@/lib/admin/forms";
import { records, type AdminClient } from "@/lib/admin/content";

export const metadata = {
  title: "Portfolio administration",
  robots: { index: false, follow: false },
};
export const instant = false;

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  await connection();
  const area = adminArea();
  if (!area || (await headers()).get("x-portfolio-admin-route") !== "1") notFound();
  const query = await searchParams;
  const screen = typeof query.screen === "string" ? query.screen : "dashboard";
  if (!adminScreens.some((value) => value === screen)) notFound();
  const session = await adminSession();
  if (!session && screen !== "login") redirect(adminLink(area, "login"));
  if (session && !session.elevated && screen !== "mfa") redirect(adminLink(area, "mfa"));
  if (session?.elevated && (screen === "login" || screen === "mfa"))
    redirect(adminLink(area, "dashboard"));
  if (screen === "login")
    return (
      <main id="main-content" className="container-page py-12">
        <Login area={area} />
      </main>
    );
  if (!session) redirect(adminLink(area, "login"));
  if (screen === "mfa")
    return (
      <main id="main-content" className="container-page py-12">
        <Mfa area={area} />
      </main>
    );
  const entity = entityOf(screen);
  const title = entity
    ? entityLabels[entity]
    : screen === "cv"
      ? "CV versions"
      : screen === "audit"
        ? "Audit log"
        : screen === "backup"
          ? "Content backup"
          : "Admin dashboard";
  return (
    <main id="main-content" className="container-page flex min-w-0 flex-col gap-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl">{title}</h1>
        <Logout area={area} />
      </div>
      <nav aria-label="Admin sections" className="flex flex-wrap gap-x-4 border-y border-line py-2">
        {[
          ["dashboard", "Dashboard"],
          ...entities.map((name) => [name, entityLabels[name]]),
          ["cv", "CV"],
          ["audit", "Audit log"],
          ["backup", "Backup"],
        ].map(([key, text]) => (
          <Link
            key={key}
            href={adminLink(area, key!)}
            aria-current={key === screen ? "page" : undefined}
            className="inline-flex tab-target items-center text-ember-ink underline"
          >
            {text}
          </Link>
        ))}
      </nav>
      {entity ? (
        <Content client={session.client} entity={entity} />
      ) : screen === "cv" ? (
        <Versions client={session.client} />
      ) : screen === "audit" ? (
        <Audit client={session.client} />
      ) : screen === "backup" ? (
        <BackupDownload />
      ) : (
        <Dashboard client={session.client} />
      )}
    </main>
  );
}
async function Dashboard({ client }: { client: AdminClient }) {
  const counts = await Promise.all(
    entities.map(async (entity) => {
      const { count, error } = await client
        .from(entity)
        .select("id", { head: true, count: "exact" });
      if (error) throw new Error("Unable to load dashboard counts.");
      return [entity, count] as const;
    }),
  );
  const { data, error } = await client
    .from("audit_log")
    .select("id,occurred_at,operation,table_name")
    .order("id", { ascending: false })
    .limit(5);
  if (error) throw new Error("Unable to load recent changes.");
  return (
    <div className="flex flex-col gap-7">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {counts.map(([entity, count]) => (
          <div className="rounded-md border border-line bg-surface p-4" key={entity}>
            <dt>{entityLabels[entity]}</dt>
            <dd className="font-serif text-2xl">{count}</dd>
          </div>
        ))}
      </dl>
      <section>
        <h2 className="font-serif text-xl">Recent changes</h2>
        {data.length ? (
          <ul className="mt-3 flex flex-col gap-2">
            {data.map((row) => (
              <li key={row.id}>
                {row.operation} · {row.table_name} ·{" "}
                <time dateTime={row.occurred_at}>{row.occurred_at.slice(0, 10)}</time>
              </li>
            ))}
          </ul>
        ) : (
          <p>No recorded changes.</p>
        )}
      </section>
    </div>
  );
}
async function Content({
  client,
  entity,
}: {
  client: AdminClient;
  entity: NonNullable<ReturnType<typeof entityOf>>;
}) {
  const [initial, cards, tools, campaignCards, campaignTools] = await Promise.all([
    records(client, entity),
    entity === "ctf_events" || entity === "campaigns"
      ? client.from("blog_cards").select("id,title").order("title")
      : null,
    entity === "campaigns" ? client.from("tools").select("id,name").order("name") : null,
    entity === "campaigns" ? client.from("campaign_blog_cards").select("*") : null,
    entity === "campaigns" ? client.from("campaign_tools").select("*") : null,
  ]);
  if (cards?.error || tools?.error || campaignCards?.error || campaignTools?.error)
    throw new Error("Unable to load related content.");
  const refs = {
    tools: tools?.data?.map((row) => ({ id: row.id, label: row.name })) ?? [],
    cards: cards?.data?.map((row) => ({ id: row.id, label: row.title })) ?? [],
  };
  const campaignLinks = Object.fromEntries(
    initial.map((row) => [
      row.id,
      {
        tools:
          campaignTools?.data
            ?.filter((link) => link.campaign_id === row.id)
            .map((link) => link.tool_id) ?? [],
        cards:
          campaignCards?.data
            ?.filter((link) => link.campaign_id === row.id)
            .map((link) => link.blog_card_id) ?? [],
      },
    ]),
  );
  return (
    <AdminEditor
      key={entity}
      entity={entity}
      initial={initial}
      refs={refs}
      campaignLinks={campaignLinks}
    />
  );
}
async function Versions({ client }: { client: AdminClient }) {
  const { data, error } = await client
    .from("cv_versions")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw new Error("Unable to load CV versions.");
  return <CvVersions versions={data} />;
}
async function Audit({ client }: { client: AdminClient }) {
  const { data, error } = await client
    .from("audit_log")
    .select("*")
    .order("id", { ascending: false })
    .limit(100);
  if (error) throw new Error("Unable to load the audit log.");
  return data.length ? (
    <ol className="flex flex-col gap-3">
      {data.map((row) => (
        <li key={row.id} className="rounded-sm border border-line bg-surface p-4">
          <details>
            <summary className="cursor-pointer">
              {row.operation} · {row.table_name} ·{" "}
              <time dateTime={row.occurred_at}>
                {row.occurred_at.slice(0, 19).replace("T", " ")}
              </time>
            </summary>
            <p className="mt-2">Actor {row.actor ?? "System"}</p>
            <pre className="mt-2 overflow-auto text-sm">
              {JSON.stringify({ before: row.before_summary, after: row.after_summary }, null, 2)}
            </pre>
          </details>
        </li>
      ))}
    </ol>
  ) : (
    <p>No recorded changes.</p>
  );
}
