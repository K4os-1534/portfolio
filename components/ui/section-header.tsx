import type { ReactNode } from "react";

import { MotionTarget } from "@/components/motion/target";
import { cn } from "@/lib/cn";

/**
 * THE section header. Every section of the report opens with the same three
 * lines, in this order:
 *
 *   1. a small mono label      SECTION 03 / CAPABILITIES
 *   2. a serif title           Capabilities
 *   3. a plain-English line    What I can actually do, in everyday words.
 *
 * The plain-language line comes first in reading order *after* the title on
 * purpose: a recruiter should understand the section before meeting any jargon.
 */
export type SectionHeaderProps = {
  /** Section number, formatted as two digits: 3 → "03". */
  readonly index: number;
  /** The mono label after the slash, e.g. "Capabilities". */
  readonly label: string;
  /** The serif title. Defaults to the label. */
  readonly title?: ReactNode;
  /** The plain-English one-liner. */
  readonly summary: ReactNode;
  /** The id of the heading element, so the section can be labelled by it. */
  readonly headingId?: string;
  /** Heading level. Defaults to `h2` for page sections. */
  readonly as?: "h1" | "h2" | "h3";
  readonly className?: string;
};

export function formatSectionNumber(index: number): string {
  if (!Number.isInteger(index) || index < 0 || index > 99) {
    throw new RangeError(`Section index must be an integer between 0 and 99, got ${index}`);
  }
  return String(index).padStart(2, "0");
}

export function SectionHeader({
  index,
  label,
  title,
  summary,
  headingId,
  as: Heading = "h2",
  className,
}: SectionHeaderProps) {
  return (
    <MotionTarget as="header" data-reveal className={cn("flex flex-col gap-3", className)}>
      <p className="flex items-center gap-3 mono-label text-clay-ink">
        <span aria-hidden="true" className="inline-block h-px w-8 bg-clay" />
        Section {formatSectionNumber(index)} / {label}
      </p>
      <Heading
        data-heading-ink
        id={headingId}
        className="font-serif text-2xl leading-tight font-medium text-ink sm:text-3xl"
      >
        {title ?? label}
      </Heading>
      <p className="max-w-[60ch] text-ink-muted">{summary}</p>
    </MotionTarget>
  );
}
