import { routeSlug } from "@/lib/site/request";
import { notFound } from "next/navigation";
import { getPortfolio } from "@/lib/supabase/public";
import { RecordPage } from "@/components/sections/record-page";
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
    robots: { index: row.is_sample === false },
    alternates: { canonical: `/work/projects/${slug}` },
  };
}
export default async function Page({ params }: PageProps<"/work/projects/[slug]">) {
  const row = await lookup((await params).slug);
  if (!row) notFound();
  return (
    <RecordPage
      label={row.is_sample === false ? "Project" : "SAMPLE · Project"}
      title={row.title}
      back="/work"
    >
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
              <a
                className="inline-flex tab-target items-center text-ember-ink underline"
                href={`/work/tools/${tool.slug}`}
              >
                {tool.name}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p>{row.tools.join(", ") || "No tools are listed."}</p>
      )}
      <h2 className="font-serif text-xl">Lessons</h2>
      <p>{row.lessons ?? "No lessons have been published for this operation."}</p>
      <h2 className="font-serif text-xl">Related writeups</h2>
      {row.related_posts?.length ? (
        <ul>
          {row.related_posts.map((post) => (
            <li key={post.slug}>
              <a
                className="inline-flex tab-target items-center text-ember-ink underline"
                href={`/blog/${post.slug}`}
              >
                {post.title}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p>No related writeups have been published.</p>
      )}
      <p>Impact · {row.impact}</p>
    </RecordPage>
  );
}
