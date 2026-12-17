import Link from "next/link";
import { NavigationFeedback } from "@/components/layout/navigation-feedback";
import { ProjectCover } from "@/components/illustrations/catalog-art";
import { routeSlug } from "@/lib/site/request";
import { notFound } from "next/navigation";
import { getPortfolio } from "@/lib/supabase/public";
import { RecordPage } from "@/components/sections/record-page";
import { showSampleBadges } from "@/lib/site/writeups";
export const instant = false;

async function lookup(slug: string) {
  if (!routeSlug.safeParse(slug).success) return;
  const { data } = await getPortfolio();
  return data.campaigns.find((row) => row.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/work/projects/[slug]">) {
  const { slug } = await params;
  const row = await lookup(slug);
  if (!row) return { title: "Project", robots: { index: false } };
  return {
    title: row.title,
    description: row.objective,
    robots: { index: row.is_sample === false },
    alternates: { canonical: `/work/projects/${slug}` },
  };
}
export default async function Page({ params }: PageProps<"/work/projects/[slug]">) {
  const row = await lookup((await params).slug);
  if (!row) notFound();
  return (
    <RecordPage
      label="Project"
      sample={row.is_sample !== false && showSampleBadges()}
      title={row.title}
      back="/work"
    >
      <div className="w-full max-w-112 overflow-hidden rounded-md">
        <ProjectCover />
      </div>
      <h2 className="font-serif text-xl">Objective</h2>
      <p>{row.objective}</p>
      <h2 className="font-serif text-xl">Approach</h2>
      <p>{row.approach}</p>
      <h2 className="font-serif text-xl">Outcome</h2>
      <p>{row.outcome}</p>
      <h2 className="font-serif text-xl">Tools</h2>
      {row.tool_records?.length ? (
        <ul>
          {row.tool_records.map((tool) => (
            <li key={tool.slug}>
              <Link
                className="inline-flex tab-target items-center text-ember-ink underline"
                href={`/work/tools/${tool.slug}`}
              >
                {tool.name}
                <NavigationFeedback label={tool.name} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p>{row.tools.join(", ") || "No tools are listed."}</p>
      )}
      <section data-scroll-reveal className="flex flex-col items-start gap-5">
        <h2 className="font-serif text-xl">Lessons</h2>
        <p>{row.lessons ?? "No lessons have been published for this project."}</p>
        <section data-scroll-reveal className="flex flex-col items-start gap-5">
          <h2 className="font-serif text-xl">Related posts</h2>
          {row.related_writeups?.length ? (
            <ul>
              {row.related_writeups.map((card) => (
                <li key={card.id}>
                  <a
                    className="inline-flex tab-target items-center text-ember-ink underline"
                    href={card.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${card.title} (opens in a new tab)`}
                  >
                    {card.title}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p>No related posts have been published.</p>
          )}
        </section>
      </section>
      <p>Impact · {row.impact}</p>
    </RecordPage>
  );
}
