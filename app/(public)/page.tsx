import type { Metadata } from "next";
import { DossierSections } from "@/components/sections/dossier";
import { sampleData } from "@/lib/content/sample-data";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export default function HomePage() {
  return <DossierSections data={sampleData} />;
}
