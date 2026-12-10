import { getPortfolio } from "@/lib/supabase/public";
import { RecordPage } from "@/components/sections/record-page";
import { ToolGrid } from "@/components/sections/tool-grid";

export const metadata = { title: "Toolset" };
export default async function Page() {
  const { data } = await getPortfolio();
  return (
    <RecordPage label="Dossier archive" title="Toolset" back="toolset">
      <ToolGrid tools={data.tools} />
    </RecordPage>
  );
}
