import Link from "next/link";

import { cn } from "@/lib/cn";

/**
 * The site's mark and name, as one link home. The round frame is the slot the
 * avatar illustration sits in; the monogram stands in until real art exists.
 *
 * The link takes its name from its visible text, with only "home" hidden, so
 * that what a sighted visitor reads and what a screen reader or voice control
 * speaks are the same words (WCAG 2.5.3, Label in Name).
 */
export function Brand({ className }: { readonly className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex tab-target items-center gap-3 rounded-sm transition-colors duration-fast ease-gentle",
        "pr-3 hover:bg-sage-subtle active:translate-y-px",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-sage-subtle shadow-sm"
      >
        <span className="font-serif text-lg leading-none font-semibold text-sage-ink">K</span>
      </span>
      <span className="flex flex-col gap-1 leading-none">
        <span className="font-serif text-lg font-semibold text-ink">K4os</span>
        <span className="mono-label text-clay-ink">Threat profile</span>
      </span>
      <span className="sr-only"> — home</span>
    </Link>
  );
}
