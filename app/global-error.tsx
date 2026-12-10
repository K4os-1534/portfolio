"use client";
import "@/styles/globals.css";
import { fontVariables } from "@/styles/fonts";
import { DossierError } from "@/components/sections/dossier-error";
export default function GlobalError({
  unstable_retry,
  reset,
}: {
  unstable_retry?: () => void;
  reset: () => void;
}) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <title>Dossier unavailable</title>
        <main>
          <DossierError retry={unstable_retry ?? reset} />
        </main>
      </body>
    </html>
  );
}
