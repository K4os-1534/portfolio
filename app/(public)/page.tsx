import type { Metadata } from "next";
import { DossierSections } from "@/components/sections/dossier";
import { getPortfolio } from "@/lib/supabase/public";
import { hasSampleCv } from "@/lib/supabase/cv";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export default async function HomePage() {
  const [portfolio, sampleCv] = await Promise.all([getPortfolio(), hasSampleCv()]);
  return <DossierSections data={portfolio.data} portfolio={portfolio} sampleCv={sampleCv} />;
}
