import { notFound } from "next/navigation";
import { sampleData } from "@/lib/content/sample-data";
import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Case study", robots: { index: false } };
export default async function Page({ params }: PageProps<"/campaigns/[slug]">) {
  const { slug } = await params;
  const row = sampleData.campaigns.find((r) => r.slug === slug);
  if (!row) notFound();
  return (
    <RecordPage label="SAMPLE · Case study" title={row.title} back="campaigns">
      <h2 className="font-serif text-xl">Objective</h2>
      <p>{row.objective}</p>
      <h2 className="font-serif text-xl">Approach</h2>
      <p>{row.approach}</p>
      <h2 className="font-serif text-xl">Outcome</h2>
      <p>{row.outcome}</p>
      <p>Tools · {row.tools.join(", ")}</p>
      <p>Impact · {row.impact}</p>
    </RecordPage>
  );
}
