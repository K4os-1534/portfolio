import { CredentialWall } from "@/components/sections/credential-wall";
import { getPortfolio } from "@/lib/supabase/public";
import { showSampleBadges } from "@/lib/site/writeups";
export const instant = false;
export const metadata = {
  title: "Credentials",
  description: "Browse K4os’s certifications and CTF events, with verification where available.",
  alternates: { canonical: "/credentials" },
};
export default async function Page() {
  const { credentials } = await getPortfolio();
  return (
    <section data-credentials-page className="flex flex-col gap-6">
      <h1 className="font-serif text-4xl">Credentials</h1>
      <CredentialWall rows={credentials} badges={showSampleBadges()} />
    </section>
  );
}
