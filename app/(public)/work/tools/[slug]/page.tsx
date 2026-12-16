import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { ToolCover } from "@/components/illustrations/catalog-art";
import { routeSlug } from "@/lib/site/request";
import { notFound } from "next/navigation";
import { CopyUsage } from "@/components/ui/copy-usage";
import { getPortfolio, publicMedia } from "@/lib/supabase/public";
import { RecordPage } from "@/components/sections/record-page";
import { showSampleBadges } from "@/lib/site/writeups";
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
    description: row.purpose,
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
      label="Tool"
      sample={row.is_sample !== false && showSampleBadges()}
      title={row.name}
      back="/work"
    >
      {demo ? (
        <figure className="flex w-full flex-col items-start gap-2">
          {demo.toLowerCase().endsWith(".mp4") ? (
            <video
              controls
              muted
              preload="none"
              src={demo}
              className="aspect-16/9 w-full rounded-md bg-surface"
              aria-label={row.name + " demo"}
            />
          ) : (
            <Image
              src={demo}
              alt={row.name + " demo"}
              width={768}
              height={432}
              unoptimized
              className="max-h-96 w-full rounded-md bg-surface object-contain"
            />
          )}
          <ButtonLink href={demo} variant="link">
            Open demo media
          </ButtonLink>
        </figure>
      ) : (
        <div className="w-full max-w-112 overflow-hidden rounded-md">
          <ToolCover kind={row.slug === "contact-sheet" ? "lens" : "terminal"} />
        </div>
      )}
      <p>{row.purpose}</p>
      {row.long_description_md && <p>{row.long_description_md}</p>}
      <div className="flex flex-wrap gap-2">
        <Chip>{row.language}</Chip>
        <Chip>{row.status}</Chip>
      </div>
      {row.features.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-serif text-xl">Features</h2>
          <ul className="flex flex-wrap gap-2">
            {row.features.map((feature) => (
              <li key={feature}>
                <Chip>
                  <Icon name="check" className="size-4" />
                  {feature}
                </Chip>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section data-scroll-reveal className="flex flex-col items-start gap-5">
        <h2 className="font-serif text-xl">Usage</h2>
        {row.usage_example ? (
          <CopyUsage text={row.usage_example} />
        ) : (
          <p>No usage example has been published.</p>
        )}
        <section data-scroll-reveal className="flex flex-col items-start gap-5">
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
          <section data-scroll-reveal className="flex flex-col items-start gap-5">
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
          </section>
        </section>
      </section>
      <p>Use assessment tools only with explicit authorization and within the agreed scope.</p>
      {row.repo_url ? (
        <ButtonLink
          href={row.repo_url}
          variant="secondary"
          iconAfter={<Icon name="external" className="size-4" />}
        >
          Repository
        </ButtonLink>
      ) : (
        <p className="text-ink-muted">Repository link pending.</p>
      )}
    </RecordPage>
  );
}
