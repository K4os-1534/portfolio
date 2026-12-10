import { DossierError } from "@/components/sections/dossier-error";
export const metadata = { title: "Dossier unavailable", robots: { index: false } };
export default function Page() {
  return <DossierError />;
}
