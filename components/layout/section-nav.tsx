"use client";
import { usePathname } from "next/navigation";
import { useActiveSection } from "./scroll-spy";
import { cn } from "@/lib/cn";
import { SECTIONS, sectionHref, sectionNumber } from "@/lib/site/sections";

/**
 * The report's table of contents: the twelve home sections, in order.
 *
 * The homepage observer supplies the active section to all three navigations.
 * The development gallery can also preview a particular active link.
 */
export type SectionNavProps = {
  readonly className?: string;
  /** Id of the section currently in view, if any. */
  readonly activeId?: string | null;
  /** Called after a link is followed, so a menu can close itself. */
  readonly onNavigate?: () => void;
};

export function SectionNav({ className, activeId, onNavigate }: SectionNavProps) {
  const current = useActiveSection();
  const pathname = usePathname();
  return (
    <nav aria-label="Report sections" className={className}>
      <ol className="flex flex-col gap-0.5">
        {SECTIONS.map((section, index) => {
          const active = (activeId ?? current) === section.id;
          return (
            <li key={section.id}>
              <a
                href={pathname === "/" ? sectionHref(section.id) : "/" + sectionHref(section.id)}
                aria-current={active ? "location" : undefined}
                onClick={onNavigate}
                className={cn(
                  "flex tab-target items-center gap-3 rounded-sm px-2",
                  "transition-[color,background-color] duration-fast ease-gentle",
                  active
                    ? "bg-sage-subtle text-ink"
                    : "text-ink-muted hover:bg-surface hover:text-ink",
                )}
              >
                <span aria-hidden="true" className="w-5 shrink-0 mono-label text-clay-ink">
                  {sectionNumber(index)}
                </span>
                <span className="text-sm font-medium">{section.label}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
