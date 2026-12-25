import type { Metadata } from "next";

import { failures } from "@/lib/site/status";
import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

/** The global 404. Rendered in the root layout for any unknown address. */
export default function NotFound() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="container-page flex flex-1 flex-col items-start justify-center gap-6 py-24"
    >
      <p className="mono-label text-clay-ink">{failures[404].badge}</p>
      <h1 className="font-serif text-3xl leading-tight font-medium text-ink sm:text-4xl">
        {failures[404].title}
      </h1>
      <p className="max-w-[60ch] text-lg text-ink-muted">{failures[404].description}</p>
      <Image
        src="/brand/k4os-avatar.svg"
        alt=""
        width={112}
        height={112}
        className="-rotate-7"
        unoptimized
      />
      <ButtonLink href="/">Back to Home</ButtonLink>
    </main>
  );
}
