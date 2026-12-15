import type { Metadata } from "next";
import { Avatar } from "@/components/brand/avatar";
import { RoomScene } from "@/components/illustrations/room-scene";
import { CvLink } from "@/components/layout/cv-link";
import { ButtonLink } from "@/components/ui/button";
import { HomeStats } from "@/components/sections/home-stats";
import { getPortfolio, unlabel } from "@/lib/supabase/public";
import { showSampleBadges } from "@/lib/site/writeups";
import { NavigationFeedback } from "@/components/layout/navigation-feedback";
import { hasSampleCv } from "@/lib/supabase/cv";

export const instant = false;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [sampleCv, portfolio] = await Promise.all([hasSampleCv(), getPortfolio()]);
  const tagline = unlabel(portfolio.profile.tagline, portfolio.sample);
  return (
    <RoomScene stats={<HomeStats portfolio={portfolio} badges={showSampleBadges()} />}>
      <Avatar className="w-42 sm:w-48 lg:w-52 xl:w-56" label="K4os, a white cat with red pupils" />
      <h1 id="room-title" className="font-serif text-display leading-tight">
        Hi, I’m K4os.
      </h1>
      <p className="text-lg text-ink">{tagline}</p>
      <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
        <ButtonLink href="/work">
          See my work
          <NavigationFeedback label="work" />
        </ButtonLink>
        <ButtonLink href="/credentials" variant="secondary">
          Credentials
          <NavigationFeedback label="credentials" />
        </ButtonLink>
        <CvLink sample={sampleCv} />
      </div>
    </RoomScene>
  );
}
