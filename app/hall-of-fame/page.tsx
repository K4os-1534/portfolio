import type { Metadata } from "next";
import CertTabs from "@/components/hof/CertTabs";

export const metadata: Metadata = {
  title: "Hall of Fame",
  description:
    "Credentials, certifications, course completions, and CTF awards earned on the path to red team.",
};

async function getCerts() {
  try {
    const { db } = await import("@/lib/db");
    return await db.certificate.findMany({ orderBy: { dateEarned: "desc" } });
  } catch {
    return [];
  }
}

export default async function HallOfFamePage() {
  const certs = await getCerts();

  return (
    <div className="min-h-screen pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-12">
          <span className="font-mono text-xs text-[#CB2957] tracking-widest uppercase">
            // Earned, Not Given
          </span>
          <h1 className="text-3xl font-bold text-[#EEEEEE] mt-2">
            Hall of Fame
          </h1>
          <p className="text-[#DDDDDD]/60 text-sm mt-3 max-w-lg leading-relaxed">
            Every credential here required real work. Professional exams,
            courses that demanded hands-on application, and CTFs that tested
            real skills.
          </p>
        </div>

        <CertTabs certs={certs} />
      </div>
    </div>
  );
}
