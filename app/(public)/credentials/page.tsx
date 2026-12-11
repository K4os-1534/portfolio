import { CredentialWall } from "@/components/sections/credential-wall";
import { getPortfolio } from "@/lib/supabase/public";
import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Certificate wall" };
export default async function Page() {
  const { credentials } = await getPortfolio();
  return (
    <RecordPage label="Credentials" title="Certificate wall">
      <CredentialWall rows={credentials} />
    </RecordPage>
  );
}
