"use client";

import Link from "next/link";
import { NavigationFeedback } from "./navigation-feedback";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { NAVIGATION } from "@/lib/site/config";

export function SiteNav({
  className,
  onNavigate,
}: {
  className?: string;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main navigation" className={className}>
      <ul className="flex flex-col gap-1 lg:flex-row lg:items-center lg:gap-4">
        {NAVIGATION.map(({ href, label }) => {
          const active = pathname === href || (href !== "/" && pathname.startsWith(href + "/"));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={onNavigate}
                className={cn(
                  "relative inline-flex tab-target items-center rounded-sm px-2 font-medium text-ink hover:text-ember-ink",
                  active &&
                    "text-ember-ink after:absolute after:inset-x-2 after:bottom-1.5 after:h-0.5 after:-rotate-2 after:rounded-full after:bg-ember",
                )}
              >
                {label}
                <NavigationFeedback label={label.toLowerCase()} />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
