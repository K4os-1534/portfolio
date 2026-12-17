import type { Metadata } from "next";
import { Avatar } from "@/components/brand/avatar";
import { RoomScene } from "@/components/illustrations/room-scene";
import { CvLink } from "@/components/layout/cv-link";
import { ButtonLink } from "@/components/ui/button";
import { getPortfolio, unlabel } from "@/lib/supabase/public";
import { NavigationFeedback } from "@/components/layout/navigation-feedback";
import { hasSampleCv } from "@/lib/supabase/cv";

export const instant = false;
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function HomePage() {
  const [sampleCv, portfolio] = await Promise.all([hasSampleCv(), getPortfolio()]);
  const tagline = unlabel(portfolio.profile.tagline, portfolio.sample);
  return (
    <RoomScene>
      <Avatar label="K4os, a white cat with red pupils" />
      <h1 id="room-title" className="font-serif">
        Hi, I’m K4os.
      </h1>
      <p className="text-ink">{tagline}</p>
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
