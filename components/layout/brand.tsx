import Link from "next/link";
import Image from "next/image";

import { NavigationFeedback } from "./navigation-feedback";
import { cn } from "@/lib/cn";

/**
 * The site's avatar mark and name, as one link home.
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
        "group inline-flex tab-target items-center gap-3 rounded-sm transition-colors duration-fast ease-gentle",
        "-ml-2 py-1.5 pr-3 pl-2 hover:bg-ember-wash active:translate-y-px",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="inline-flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-surface shadow-sm"
      >
        <Image src="/brand/k4os-avatar.svg" alt="" width={34} height={34} unoptimized />
      </span>
      <span className="flex flex-col gap-1 leading-none">
        <span className="font-serif text-lg font-semibold text-ink">K4os</span>
      </span>
      <span className="sr-only"> — home</span>
      <NavigationFeedback label="home" />
    </Link>
  );
}
