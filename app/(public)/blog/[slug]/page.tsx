import { routeSlug } from "@/lib/site/request";
import { notFound } from "next/navigation";
import { getPortfolio } from "@/lib/supabase/public";
import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Intel report", robots: { index: false } };
export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  if (!routeSlug.safeParse(slug).success) notFound();
  const { data } = await getPortfolio();
  const row = data.posts.find((r) => r.slug === slug && r.status === "published");
  if (!row) notFound();
  return (
    <RecordPage
      label={row.is_sample === false ? "Intel report" : "SAMPLE · Intel report"}
      title={row.title}
      back="intel"
    >
      <p>{row.excerpt}</p>
      <p>{row.content_md}</p>
      <p>
        {row.tags.join(" · ")} · {row.published_at}
      </p>
    </RecordPage>
  );
}
