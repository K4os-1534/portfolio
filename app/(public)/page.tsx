import type { Metadata } from "next";
import { Avatar } from "@/components/brand/avatar";
import { RoomScene } from "@/components/illustrations/room-scene";
import { CvLink } from "@/components/layout/cv-link";
import { ButtonLink } from "@/components/ui/button";
import { profile } from "@/lib/content/sample-data";
import { hasSampleCv } from "@/lib/supabase/cv";

export const instant = false;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const sampleCv = await hasSampleCv();
  return (
    <RoomScene>
      <Avatar className="w-42 sm:w-48 lg:w-52 xl:w-56" label="K4os, a white cat with red pupils" />
      <h1 id="room-title" className="font-serif text-display leading-tight">
        Hi, I’m K4os.
      </h1>
      <p className="text-lg text-ink">{profile.tagline}.</p>
      <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
        <ButtonLink href="/work">See my work</ButtonLink>
        <ButtonLink href="/credentials" variant="secondary">
          Credentials
        </ButtonLink>
        <CvLink sample={sampleCv} />
      </div>
    </RoomScene>
  );
}
