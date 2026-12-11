import { ToolCover } from "@/components/illustrations/catalog-art";
import { routeSlug } from "@/lib/site/request";
import { notFound } from "next/navigation";
import { CopyUsage } from "@/components/ui/copy-usage";
import { getPortfolio, publicMedia } from "@/lib/supabase/public";
import { RecordPage } from "@/components/sections/record-page";
export const instant = false;

async function lookup(slug: string) {
  if (!routeSlug.safeParse(slug).success) return;
  const { data } = await getPortfolio();
  return data.tools.find((row) => row.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/work/tools/[slug]">) {
  const { slug } = await params;
  const row = await lookup(slug);
  if (!row) return { title: "Tool", robots: { index: false } };
  return {
    title: row.name,
    robots: { index: row.is_sample === false },
    alternates: { canonical: `/work/tools/${slug}` },
  };
}
export default async function Page({ params }: PageProps<"/work/tools/[slug]">) {
  const row = await lookup((await params).slug);
  if (!row) notFound();
  const demo = publicMedia(row.demo_media_path);
  return (
    <RecordPage
      label={row.is_sample === false ? "Tool" : "SAMPLE · Tool"}
      title={row.name}
      back="/work"
    >
      {!demo && (
        <div className="w-full max-w-112 overflow-hidden rounded-md">
          <ToolCover kind={row.slug === "contact-sheet" ? "lens" : "terminal"} />
        </div>
      )}
      <p>{row.purpose}</p>
      <p>{row.long_description_md}</p>
      <p>
        {row.language} · {row.status}
      </p>
      <h2 className="font-serif text-xl">Features</h2>
      <ul className="list-disc pl-6">
        {row.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {demo && (
        <div className="w-full">
          {demo.toLowerCase().endsWith(".mp4") && (
            <video
              controls
              muted
              preload="none"
              src={demo}
              className="aspect-16/9 w-full rounded-md bg-surface"
              aria-label={row.name + " demo"}
            />
          )}
          <a href={demo} className="inline-flex tab-target items-center text-ember-ink underline">
            Open demo media
          </a>
        </div>
      )}
      <h2 className="font-serif text-xl">Usage</h2>
      {row.usage_example ? (
        <CopyUsage text={row.usage_example} />
      ) : (
        <p>No usage example has been published.</p>
      )}
      <h2 className="font-serif text-xl">Requirements</h2>
      {row.requirements?.length ? (
        <ul className="list-disc pl-6">
          {row.requirements.map((requirement) => (
            <li key={requirement}>{requirement}</li>
          ))}
        </ul>
      ) : (
        <p>No requirements have been published.</p>
      )}
      <h2 className="font-serif text-xl">Changelog</h2>
      {row.changelog?.length ? (
        <ul className="list-disc pl-6">
          {row.changelog.map((change) => (
            <li key={change}>{change}</li>
          ))}
        </ul>
      ) : (
        <p>No releases have been published.</p>
      )}
      <p>Use assessment tools only with explicit authorization and within the agreed scope.</p>
      {row.repo_url ? (
        <a
          className="inline-flex tab-target items-center text-ember-ink underline"
          href={row.repo_url}
        >
          Repository
        </a>
      ) : (
        <p>Sample prototype. A public repository has not been supplied.</p>
      )}
    </RecordPage>
  );
}
