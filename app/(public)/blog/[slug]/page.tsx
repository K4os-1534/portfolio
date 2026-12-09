import { notFound } from "next/navigation";
import { sampleData } from "@/lib/content/sample-data";
import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Intel report", robots: { index: false } };
export default async function Page({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const row = sampleData.posts.find((r) => r.slug === slug && r.status === "published");
  if (!row) notFound();
  return (
    <RecordPage label="SAMPLE · Intel report" title={row.title} back="intel">
      <p>{row.excerpt}</p>
      <p>{row.content_md}</p>
      <p>
        {row.tags.join(" · ")} · {row.published_at}
      </p>
    </RecordPage>
  );
}
