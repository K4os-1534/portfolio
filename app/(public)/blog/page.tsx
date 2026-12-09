import { ReportCards } from "@/components/sections/dossier";
import { sampleData } from "@/lib/content/sample-data";
import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Intel reports", robots: { index: false } };
export default function Page() {
  return (
    <RecordPage label="Dossier archive" title="Intel reports" back="intel">
      <ReportCards data={sampleData} all />
    </RecordPage>
  );
}
