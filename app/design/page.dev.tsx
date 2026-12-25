import { channels } from "@/lib/content/sample-data";
import { EmptyCover } from "@/components/illustrations/catalog-art";
import { ArtSpecimens } from "@/components/illustrations/art-specimens";
import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";

import { Avatar } from "@/components/brand/avatar";
import { ButtonSpecimens, FilterSpecimen } from "@/components/brand/gallery-specimens";
import { Brand } from "@/components/layout/brand";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Chip, type ChipTone } from "@/components/ui/chip";
import { Dialog } from "@/components/ui/dialog";
import { EmptyState, Loader, PageLoading } from "@/components/ui/feedback";
import { Icon, type IconName } from "@/components/ui/icon";

import { SectionHeader } from "@/components/ui/section-header";
import { SkillTile } from "@/components/ui/skill-tile";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { TOKENS } from "@/lib/design/tokens.generated";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

const PALETTE = [
  ["Sand", "bg"],
  ["Paper", "surface"],
  ["Hairline", "border"],
  ["Ink", "text"],
  ["Muted ink", "text-muted"],
  ["Ember", "ember"],
  ["Ember ink", "ember-ink"],
  ["Ember wash", "ember-wash"],
  ["Sage", "sage"],
  ["Sage ink", "sage-ink"],
  ["Clay", "clay"],
  ["Blush", "blush"],
  ["Honey", "honey"],
] as const;
const CHIPS: readonly ChipTone[] = [
  "neutral",
  "ember",
  "info",
  "success",
  "warning",
  "danger",
  "clay",
];

const ICON_GROUPS = [
  {
    title: "Navigation",
    entries: [
      ["Home", "home"],
      ["Work", "work"],
      ["Credentials", "award"],
      ["Blog", "book"],
      ["About", "about"],
      ["Contact", "mail"],
      ["Menu", "menu"],
    ],
  },
  {
    title: "Actions",
    entries: [
      ["Download", "download"],
      ["External", "external"],
      ["Next", "arrowRight"],
      ["Previous", "arrowLeft"],
      ["Expand", "chevron"],
      ["Close", "close"],
      ["Filter", "filter"],
      ["Search", "search"],
      ["Copy", "copy"],
    ],
  },
  {
    title: "Skills & status",
    entries: [
      ["Terminal", "terminal"],
      ["Image analysis", "lens"],
      ["Network", "network"],
      ["Identity", "fingerprint"],
      ["Locked", "lock"],
      ["Complete", "check"],
      ["Caution", "alert"],
      ["Info", "info"],
    ],
  },
  {
    title: "Handles",
    entries: [
      ["HTB", "htb"],
      ["THM", "thm"],
      ["GitHub", "github"],
      ["LinkedIn", "linkedin"],
      ["Discord", "discord"],
    ],
  },
  {
    title: "Preferences & detail",
    entries: [
      ["System", "monitor"],
      ["Light", "sun"],
      ["Dark", "moon"],
      ["Sparkle", "sparkle"],
    ],
  },
] as const satisfies readonly {
  title: string;
  entries: readonly (readonly [string, IconName])[];
}[];

export default function DesignPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="container-page flex flex-col gap-14 pt-7 pb-20 sm:gap-20 sm:pt-10"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <Brand />
        <div className="flex flex-wrap items-center gap-3">
          <ThemeToggle />
        </div>
      </div>

      <header className="grid items-center gap-6 md:grid-cols-[1fr_1fr] md:gap-12">
        <div className="flex flex-col items-start gap-4">
          <h1 className="font-serif text-display leading-none text-ink">Design system</h1>
          <p className="max-w-96 text-ink-muted">
            The K4os avatar, Matcha &amp; Sand with Ember, and the components that carry the design
            across the portfolio.
          </p>
          <nav aria-label="Gallery sections" className="flex flex-wrap gap-x-5 gap-y-2">
            <a className="gallery-link" href="#palette">
              Palette
            </a>
            <a className="gallery-link" href="#avatar">
              Avatar
            </a>
            <a className="gallery-link" href="#icons">
              Icons
            </a>
            <a className="gallery-link" href="#components">
              Components
            </a>
            <a className="gallery-link" href="#illustrations">
              Illustrations
            </a>
          </nav>
        </div>
        <figure className="grid min-h-48 place-items-center rounded-lg border border-line bg-avatar-stage shadow-sm sm:min-h-60">
          <Avatar
            className="size-44 sm:size-56"
            label="K4os, a white cat with bright red pupils and pink cheeks"
          />
        </figure>
      </header>

      <GallerySection id="palette" title="Palette & type">
        <div className="grid gap-4 lg:grid-cols-2">
          <Palette theme="light" />
          <Palette theme="dark" />
        </div>
        <div className="grid gap-5 border-t border-line pt-5 sm:grid-cols-2">
          <div>
            <p className="font-serif text-2xl text-ink">A quiet afternoon</p>
            <p className="text-sm text-ink-muted">Fraunces for headings</p>
          </div>
          <div>
            <p className="text-base text-ink">A few words about the work.</p>
            <p className="text-sm text-ink-muted">DM Sans for body text</p>
            <p className="mt-3 font-mono text-xs text-ink-muted">JetBrains Mono · 2026</p>
          </div>
        </div>
      </GallerySection>

      <GallerySection id="avatar" title="Avatar">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5">
          <AvatarSpecimen caption="Owner reference" reference>
            <Image
              src="/brand/k4os-avatar-source.png"
              alt="Original hand-drawn K4os avatar"
              loading="eager"
              width={240}
              height={240}
              className="size-full max-h-44 object-contain md:max-h-none"
              unoptimized
            />
          </AvatarSpecimen>
          <AvatarSpecimen caption="Layered trace on paper">
            <Avatar className="size-full scale-90" label="K4os avatar vector trace" />
          </AvatarSpecimen>
          <AvatarSpecimen caption="Layered trace at night" dark>
            <Avatar
              className="size-full scale-90"
              label="K4os avatar vector trace on a dark surface"
            />
          </AvatarSpecimen>
        </div>
        <figure className="flex items-center gap-4 self-start rounded-md border border-line bg-avatar-stage px-4">
          <Avatar pose="blink" className="size-24" />
          <figcaption className="pr-3 text-sm text-ink">Blink pose</figcaption>
        </figure>
        <a className="self-start gallery-link" href="/brand/k4os-avatar.svg" download>
          Download SVG
        </a>
      </GallerySection>

      <GallerySection id="icons" title="Icons">
        <div className="grid gap-4 lg:grid-cols-2">
          {ICON_GROUPS.map(({ title, entries }) => (
            <div key={title} className="rounded-lg border border-line bg-surface p-4 sm:p-5">
              <h3 className="mb-3 font-serif text-lg text-ink">{title}</h3>
              <ul className="grid grid-cols-3 gap-x-2 gap-y-4 sm:grid-cols-4">
                {entries.map(([label, name]) => (
                  <li
                    key={name}
                    className="flex min-w-0 flex-col items-center gap-2 text-center text-sm text-ink-muted"
                  >
                    <Icon name={name} />
                    {label}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </GallerySection>

      <GallerySection id="components" title="Components">
        <h3 className="font-serif text-xl text-ink">Buttons</h3>
        <ButtonSpecimens />

        <h3 className="font-serif text-xl text-ink">Cards, chips &amp; tiles</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <Card interactive>
            <Card.Header>
              <CardTitle>Image forensics</CardTitle>
            </Card.Header>
            <Card.Body>
              <p>A specimen for tool and project summaries.</p>
            </Card.Body>
            <Card.Footer>
              <Chip tone="ember">Sample</Chip>
              <ButtonLink href="#icons" variant="link">
                See the icon set
              </ButtonLink>
            </Card.Footer>
          </Card>
          <SkillTile
            name="Image analysis"
            icon="lens"
            level={2}
            evidence="Sample evidence from a local practice exercise."
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {CHIPS.map((tone) => (
            <Chip key={tone} tone={tone}>
              {tone}
            </Chip>
          ))}
        </div>
        <FilterSpecimen />

        <h3 className="font-serif text-xl text-ink">Dialogs &amp; feedback</h3>
        <div className="flex flex-wrap items-center gap-5">
          <Dialog title="Preview a dialog" triggerLabel="Open example dialog">
            A native dialog with keyboard focus containment and Escape to close.
          </Dialog>
          <Loader label="Loading credentials…" />
          <PageLoading label="Loading work…" />
        </div>
        <EmptyState art={<EmptyCover scene="vacant" />} title="No tools published yet." />
        <EmptyState art={<EmptyCover scene="pressed" />} title="Nothing published yet.">
          <ButtonLink href={channels.blog} variant="secondary">
            Visit the blog
          </ButtonLink>
        </EmptyState>
        <EmptyState title="No matching credentials" description="Try a different filter." />
      </GallerySection>
      <GallerySection id="illustrations" title="Illustrations">
        <ArtSpecimens />
      </GallerySection>
    </main>
  );
}

function GallerySection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="flex scroll-mt-5 flex-col gap-5 border-t border-line pt-5"
    >
      <SectionHeader headingId={`${id}-heading`} label={title} />
      {children}
    </section>
  );
}

function AvatarSpecimen({
  caption,
  dark,
  reference,
  children,
}: {
  caption: string;
  dark?: boolean;
  reference?: boolean;
  children: ReactNode;
}) {
  return (
    <figure
      className={
        reference
          ? "col-span-2 flex min-w-0 flex-col gap-2 md:col-span-1"
          : "flex min-w-0 flex-col gap-2"
      }
    >
      <div
        data-theme={dark ? "dark" : "light"}
        className={
          reference
            ? "grid min-h-44 place-items-center rounded-lg border border-line bg-avatar-stage md:aspect-square md:px-6"
            : "grid aspect-square place-items-center rounded-lg border border-line bg-avatar-stage px-3 sm:px-6"
        }
      >
        {children}
      </div>
      <figcaption className="text-sm text-ink-muted">{caption}</figcaption>
    </figure>
  );
}

function Palette({ theme }: { theme: "light" | "dark" }) {
  return (
    <div data-theme={theme} className="rounded-lg border border-line bg-surface p-4 sm:p-5">
      <h3 className="mb-4 font-serif text-lg text-ink">{theme === "light" ? "Light" : "Dark"}</h3>
      <ul className="grid grid-cols-3 gap-x-2 gap-y-3 sm:grid-cols-5">
        {PALETTE.map(([label, name]) => {
          const token = `--${name}`;
          return (
            <li key={name} className="flex min-w-0 flex-col gap-1.5">
              <span
                className="h-9 rounded-sm border border-line"
                style={{ backgroundColor: `var(${token})` }}
                aria-hidden="true"
              />
              <span className="text-sm text-ink">{label}</span>
              <code className="text-xs text-ink-muted">{TOKENS[theme][token]}</code>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
