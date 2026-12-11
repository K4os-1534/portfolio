import { CvLink } from "@/components/layout/cv-link";
import type { Metadata } from "next";
import { Avatar } from "@/components/brand/avatar";
import { ButtonLink } from "@/components/ui/button";
import { profile } from "@/lib/content/sample-data";

import { hasSampleCv } from "@/lib/supabase/cv";

export const instant = false;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const sampleCv = await hasSampleCv();
  return (
    <section className="mx-auto grid max-w-224 items-center gap-10 py-8 md:grid-cols-2 md:py-16">
      <div className="flex flex-col items-start gap-5">
        <h1 className="font-serif text-display leading-tight">Hi, I’m K4os.</h1>
        <p className="text-lg text-ink-muted">{profile.tagline}.</p>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/work">See my work</ButtonLink>
          <ButtonLink href="/credentials" variant="secondary">
            Credentials
          </ButtonLink>
          <CvLink sample={sampleCv} />
        </div>
      </div>
      <div className="grid min-h-64 place-items-center rounded-lg border border-line bg-avatar-stage">
        <Avatar className="size-56" label="K4os, a white cat with red pupils" />
      </div>
    </section>
  );
}
