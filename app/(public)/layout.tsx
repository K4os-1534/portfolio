import { PublicMotion } from "@/components/motion/public-motion";
import { Icon } from "@/components/ui/icon";
import { CvLink } from "@/components/layout/cv-link";
import type { ReactNode } from "react";
import { Brand } from "@/components/layout/brand";
import { ContactFallback, ContactPanel } from "@/components/layout/contact";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SiteNav } from "@/components/layout/site-nav";
import { NAVIGATION } from "@/lib/site/config";
import { channels } from "@/lib/content/sample-data";

export default function PublicLayout({ children }: { readonly children: ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-header border-b border-line bg-surface">
        <div className="container-page flex min-h-16 items-center justify-between gap-1">
          <Brand />
          <SiteNav className="hidden lg:block" />
          <div className="flex items-center gap-1 lg:gap-2">
            <ThemeToggle />
            <div className="hidden items-center gap-1 lg:flex">
              <CvLink />
              <ContactPanel />
              <ContactFallback />
            </div>
            <div className="lg:hidden">
              <MobileMenu />
            </div>
          </div>
          <noscript>
            <nav aria-label="Main navigation" className="flex flex-wrap gap-x-3 lg:hidden">
              {NAVIGATION.map(({ href, label }) => (
                <a key={href} href={href}>
                  {label}
                </a>
              ))}
            </nav>
          </noscript>
        </div>
      </header>
      <div id="public-navigation-feedback" className="public-navigation-feedback" />
      <main
        id="main-content"
        data-public-main
        tabIndex={-1}
        className="container-page w-full flex-1 py-7 focus-visible:outline-none sm:py-10 lg:py-14"
      >
        {children}
        <PublicMotion />
      </main>
      <footer id="footer" className="border-t border-line bg-surface">
        <div className="container-page flex flex-wrap items-center justify-between gap-2 py-3">
          <span className="font-serif font-semibold">K4os © 2026</span>
          <div className="flex items-center gap-4 text-sm">
            <a
              className="inline-flex tab-target items-center text-ember-ink underline"
              href="/.well-known/security.txt"
            >
              security.txt
            </a>
            <a
              className="inline-flex tab-target items-center text-ember-ink underline"
              href={channels.github}
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
              <Icon name="external" className="ml-1 size-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
