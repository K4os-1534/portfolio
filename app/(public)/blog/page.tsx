import { ReportCards } from "@/components/sections/dossier";
import { getPortfolio } from "@/lib/supabase/public";
import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Intel reports", robots: { index: false } };
export default async function Page() {
  const { data } = await getPortfolio();
  return (
    <RecordPage label="Dossier archive" title="Intel reports" back="intel">
      <ReportCards data={data} all />
    </RecordPage>
  );
}
