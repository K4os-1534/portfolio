import type { Metadata } from "next";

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
      <p className="mono-label text-clay-ink">404 · No such record</p>
      <h1 className="font-serif text-3xl leading-tight font-medium text-ink sm:text-4xl">
        This page slipped off the desk.
      </h1>
      <p className="max-w-[60ch] text-lg text-ink-muted">
        The link may be old, or the page has moved. The dossier itself is intact.
      </p>
      <ButtonLink href="/">Back to the profile</ButtonLink>
    </main>
  );
}
