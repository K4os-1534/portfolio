import type { Metadata } from "next";
import { DossierSections } from "@/components/sections/dossier";
import { getPortfolio } from "@/lib/supabase/public";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export default async function HomePage() {
  const portfolio = await getPortfolio();
  return <DossierSections data={portfolio.data} portfolio={portfolio} />;
}
