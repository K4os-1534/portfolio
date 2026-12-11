"use client";

import { failures } from "@/lib/site/status";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar } from "@/components/brand/avatar";

export function PortfolioError({ retry }: { retry?: () => void }) {
  return (
    <section className="container-page flex flex-col items-start gap-5 py-16">
      <p className="mono-label text-clay-ink">{failures[500].badge}</p>
      <h1 className="font-serif text-3xl">{failures[500].title}</h1>
      <p>{failures[500].description}</p>
      <Avatar className="size-28" pose="blink" />
      <div className="flex flex-wrap gap-3">
        {retry && <Button onClick={retry}>Try again</Button>}
        <ButtonLink href="/" variant="secondary">
          Back to the profile
        </ButtonLink>
      </div>
    </section>
  );
}
