import { CertificateWall } from "@/components/sections/dossier";
import { sampleData } from "@/lib/content/sample-data";
import { RecordPage } from "@/components/sections/record-page";
export const metadata = { title: "Certificate wall", robots: { index: false } };
export default function Page() {
  return (
    <RecordPage label="Dossier archive" title="Certificate wall" back="credentials">
      <CertificateWall data={sampleData} />
    </RecordPage>
  );
}
