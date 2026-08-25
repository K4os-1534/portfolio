import type { Metadata } from "next";
import { Suspense } from "react";
import CertTabs from "@/components/hof/CertTabs";

export const metadata: Metadata = {
  title: "Hall of Fame",
  description:
    "Credentials, certifications, course completions, and CTF awards earned on the path to red team.",
};

export const revalidate = 60

async function getCerts() {
  try {
    const { getCachedCertificates } = await import("@/lib/queries");
    const { docs } = await getCachedCertificates();
    // @ts-ignore
    return docs.map(doc => ({
      ...doc,
      dateEarned: doc.dateEarned ? new Date(doc.dateEarned) : new Date(),
      image: doc.image
    }));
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

        <Suspense fallback={<div className="font-mono text-sm text-[#DDDDDD]/40">Loading...</div>}>
          <CertTabs certs={certs} />
        </Suspense>
      </div>
    </div>
  );
}
