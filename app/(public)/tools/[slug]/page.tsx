import { notFound } from "next/navigation";
import { sampleData } from "@/lib/content/sample-data";
import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Tool profile", robots: { index: false } };
export default async function Page({ params }: PageProps<"/tools/[slug]">) {
  const { slug } = await params;
  const row = sampleData.tools.find((r) => r.slug === slug);
  if (!row) notFound();
  return (
    <RecordPage label="SAMPLE · Tool profile" title={row.name} back="toolset">
      <p>{row.purpose}</p>
      <p>{row.long_description_md}</p>
      <p>
        {row.language} · {row.status}
      </p>
      <ul>
        {row.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      {row.repo_url ? (
        <a href={row.repo_url}>Repository</a>
      ) : (
        <p>Sample prototype. A public repository has not been supplied.</p>
      )}
    </RecordPage>
  );
}
