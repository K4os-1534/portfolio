import type { ReactNode } from "react";

import { Brand } from "@/components/layout/brand";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { PreferenceControls } from "@/components/layout/preference-controls";
import { SectionNav } from "@/components/layout/section-nav";
import { MAIN_CONTENT_ID } from "@/lib/site/sections";

/**
 * Chrome shared by every public page: a compact top bar with a slide-in menu
 * on small screens, a sticky table of contents on the left from `lg` up, and
 * the footer. The homepage passes its active section to the sidebar through
 * the scroll-spy; other pages highlight nothing in it.
 */
export default function PublicLayout({ children }: { readonly children: ReactNode }) {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-header border-b border-line bg-bg/90 backdrop-blur-sm lg:hidden">
        <div className="container-page flex h-14 items-center justify-between">
          <Brand />
          <MobileMenu />
        </div>
      </header>

      <div className="container-page flex flex-1 items-stretch gap-x-8">
        <aside className="hidden w-56 shrink-0 lg:block xl:w-64">
          <div className="sticky top-0 flex max-h-svh flex-col gap-6 overflow-y-auto py-8 pr-2">
            <Brand />
            <SectionNav />
            <PreferenceControls className="border-t border-line pt-4" />
          </div>
        </aside>

        <main
          id={MAIN_CONTENT_ID}
          tabIndex={-1}
          className="min-w-0 flex-1 py-10 focus-visible:outline-none lg:py-14"
        >
          {children}
        </main>
      </div>

      <footer className="mt-16 border-t border-line bg-surface">
        <div className="container-page flex flex-col gap-8 py-10 lg:py-14">
          <div className="flex flex-col gap-8 md:flex-row md:justify-between">
            <div className="max-w-112">
              <p className="mono-label text-clay-ink">End of report</p>
              <p className="mt-3 font-serif text-xl text-ink">
                That is the whole dossier, for now.
              </p>
            </div>
            <SectionNav className="w-full max-w-80 md:w-auto" />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <p className="mono-label text-ink-muted">K4os · Threat profile · TLP:CLEAR</p>
            <PreferenceControls className="flex-row flex-wrap items-center gap-4" />
          </div>
        </div>
      </footer>
    </div>
  );
}
