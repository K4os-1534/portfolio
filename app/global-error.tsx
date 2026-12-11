"use client";
import "@/styles/globals.css";
import { fontVariables } from "@/styles/fonts";
import { PortfolioError } from "@/components/sections/portfolio-error";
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
        <title>Portfolio unavailable</title>
        <main>
          <PortfolioError retry={unstable_retry ?? reset} />
        </main>
      </body>
    </html>
  );
}
