import type { Metadata } from "next";
import { Fragment, type ReactNode } from "react";
import { ArrowUpRight, Download } from "lucide-react";

import { Brand } from "@/components/layout/brand";
import { SectionNav } from "@/components/layout/section-nav";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardMeta, CardTitle } from "@/components/ui/card";
import { Chip, ChipButton, type ChipTone } from "@/components/ui/chip";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { SectionHeader } from "@/components/ui/section-header";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/cn";
import { TOKENS } from "@/lib/design/tokens.generated";
import { SECTIONS } from "@/lib/site/sections";

export const metadata: Metadata = {
  title: "Design system",
  robots: { index: false, follow: false },
};

/**
 * The design gallery: every component in every state on one page, so a second
 * version of anything becomes obvious.
 *
 * The `.dev.tsx` extension only counts as a page in development (see
 * `pageExtensions` in next.config.ts). A production build has no `/design`
 * route at all, so there is nothing to gate, hide or noindex.
 */

export default function DesignPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="container-page flex flex-col gap-20 py-10 lg:py-16"
    >
      <header className="flex flex-col gap-3">
        <p className="mono-label text-clay-ink">Internal · not part of production</p>
        <h1 className="font-serif text-3xl leading-tight font-medium text-ink sm:text-4xl">
          Design system
        </h1>
        <p className="max-w-[60ch] text-ink-muted">
          Every component, token and state in one place. Anything that looks different from its
          sibling here is a bug.
        </p>
      </header>

      <GallerySection index="01" title="Colour tokens">
        <div className="grid gap-8 lg:grid-cols-2">
          <SwatchGroup heading="Light — Matcha & Sand" theme="light" />
          <SwatchGroup heading="Dark — Matcha Night" theme="dark" />
        </div>
      </GallerySection>

      <GallerySection index="02" title="Typography">
        <TypeSpecimen />
      </GallerySection>

      <GallerySection index="03" title="Radius, shadow and spacing">
        <div className="flex flex-wrap gap-8">
          <div className="flex gap-6">
            {(["sm", "md", "lg"] as const).map((radius) => (
              <figure key={radius} className="flex flex-col items-center gap-2">
                <div
                  className={cn(
                    "flex h-24 w-36 items-center justify-center rounded-md bg-surface",
                    radius === "sm" && "rounded-sm",
                    radius === "lg" && "rounded-lg",
                  )}
                >
                  <span className="mono-label text-ink-muted">{RADIUS_PX[radius]}</span>
                </div>
                <figcaption className="mono-label text-ink-muted">radius {radius}</figcaption>
              </figure>
            ))}
          </div>
          <div className="flex gap-6">
            {(["sm", "md", "lg"] as const).map((shadow) => (
              <figure key={shadow} className="flex flex-col items-center gap-2">
                <div
                  className={cn(
                    "h-24 w-36 rounded-md bg-surface",
                    shadow === "sm" && "shadow-sm",
                    shadow === "md" && "shadow-md",
                    shadow === "lg" && "shadow-lg",
                  )}
                />
                <figcaption className="mono-label text-ink-muted">shadow {shadow}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        <div
          className="flex max-w-112 flex-col gap-3"
          role="img"
          aria-label="Spacing scale in steps of 4 pixels"
        >
          {SPACING_STEPS.map((step) => (
            <div key={step} className="flex items-center gap-3" aria-hidden="true">
              <span className="w-12 shrink-0 mono-label text-ink-muted">{step * 4}px</span>
              <span className="block h-4 rounded-full bg-sage" style={{ inlineSize: step * 4 }} />
            </div>
          ))}
        </div>
      </GallerySection>

      <GallerySection index="04" title="Buttons">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">Button variants, sizes and states</caption>
            <thead>
              <tr>
                {[
                  "Variant",
                  "Small",
                  "Medium",
                  "Large",
                  "Hover",
                  "Pressed",
                  "Disabled",
                  "Loading",
                ].map((heading) => (
                  <th
                    key={heading}
                    scope="col"
                    className="border-b border-line pr-6 pb-3 font-medium text-ink"
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {BUTTON_VARIANTS.map((variant) => (
                <tr key={variant}>
                  <th scope="row" className="border-b border-line py-4 pr-6 align-middle">
                    <code className="font-mono text-sm text-ink">{variant}</code>
                  </th>
                  <td className="border-b border-line py-4 pr-6 align-middle">
                    <Button variant={variant} size="sm">
                      {capitalise(variant)}
                    </Button>
                  </td>
                  <td className="border-b border-line py-4 pr-6 align-middle">
                    <Button variant={variant}>{capitalise(variant)}</Button>
                  </td>
                  <td className="border-b border-line py-4 pr-6 align-middle">
                    <Button variant={variant} size="lg">
                      {capitalise(variant)}
                    </Button>
                  </td>
                  <td className="border-b border-line py-4 pr-6 align-middle">
                    <Force state="hover">
                      <Button variant={variant}>Hover</Button>
                    </Force>
                  </td>
                  <td className="border-b border-line py-4 pr-6 align-middle">
                    <Force state="active">
                      <Button variant={variant}>Pressed</Button>
                    </Force>
                  </td>
                  <td className="border-b border-line py-4 pr-6 align-middle">
                    <Button variant={variant} disabled>
                      Disabled
                    </Button>
                  </td>
                  <td className="border-b border-line py-4 align-middle">
                    <Button variant={variant} loading>
                      Loading
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button icon={<Download className="size-4" aria-hidden="true" />}>With icon</Button>
          <ButtonLink href="#design-target" variant="secondary">
            Internal link
          </ButtonLink>
          <ButtonLink
            href="https://example.com/"
            variant="secondary"
            iconAfter={<ArrowUpRight className="size-4" aria-hidden="true" />}
          >
            External link
          </ButtonLink>
          <span id="design-target" />
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <Button autoFocus>Focused button</Button>
          <a href="#design-target" autoFocus className="text-sage-ink underline underline-offset-4">
            Focused link
          </a>
          <p className="text-sm text-ink-muted">
            The focus ring: 2px sage with a 3px gap, everywhere.
          </p>
        </div>
      </GallerySection>

      <GallerySection index="05" title="Cards">
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <Card.Header>
              <CardMeta>SAMPLE · id-001</CardMeta>
              <CardTitle>Default card</CardTitle>
            </Card.Header>
            <Card.Body>
              <p>Body copy sits here at the body size and line height.</p>
            </Card.Body>
            <Card.Footer>
              <Chip tone="sage">tag</Chip>
              <Button variant="link" size="sm" className="ml-auto">
                Details
              </Button>
            </Card.Footer>
          </Card>
          <Card interactive>
            <Card.Header>
              <CardMeta>SAMPLE · id-002</CardMeta>
              <CardTitle>Interactive card</CardTitle>
            </Card.Header>
            <Card.Body>
              <p>Lifts a few pixels on hover, with a warm shadow.</p>
            </Card.Body>
          </Card>
          <Force state="hover">
            <Card interactive>
              <Card.Header>
                <CardMeta>SAMPLE · id-003</CardMeta>
                <CardTitle>Interactive, hovered</CardTitle>
              </Card.Header>
              <Card.Body>
                <p>The same card with its hover state held.</p>
              </Card.Body>
            </Card>
          </Force>
        </div>
      </GallerySection>

      <GallerySection index="06" title="Chips and filters">
        <ul className="flex flex-wrap gap-2" aria-label="Chip tones">
          {CHIP_TONES.map((tone) => (
            <li key={tone}>
              <Chip tone={tone}>{tone}</Chip>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3" role="group" aria-label="Example filters">
          <ChipButton pressed={false}>All</ChipButton>
          <ChipButton pressed tone="sage">
            Year
          </ChipButton>
          <ChipButton pressed tone="clay">
            Platform
          </ChipButton>
          <ChipButton pressed={false} disabled>
            Disabled
          </ChipButton>
          <Force state="hover">
            <ChipButton pressed={false}>Hover</ChipButton>
          </Force>
        </div>
      </GallerySection>

      <GallerySection index="07" title="Section header">
        <div className="rounded-lg bg-bg p-6 sm:p-8">
          <SectionHeader
            index={5}
            label="Capabilities"
            title="Capabilities (TTPs)"
            summary="The skills I actually use on engagements, grouped the way defenders catalogue them."
          />
        </div>
      </GallerySection>

      <GallerySection index="08" title="Preference controls">
        <div className="flex flex-wrap items-center gap-8 rounded-md border border-line bg-surface p-5">
          <ThemeToggle />
          <MotionToggle />
          <p className="max-w-112 text-sm text-ink-muted">
            Their selected state follows the page, not React state, so it is already correct on the
            first paint.
          </p>
        </div>
      </GallerySection>

      <GallerySection index="09" title="Navigation">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="flex flex-col gap-4 rounded-md border border-line bg-bg p-5">
            <Brand />
            <SectionNav />
          </div>
          <div className="flex flex-col gap-4 rounded-md border border-line bg-bg p-5">
            <Brand />
            <SectionNav activeId="capabilities" />
          </div>
          <div className="flex flex-col gap-2 text-sm text-ink-muted">
            <p>
              Twelve sections, defined once in{" "}
              <code className="font-mono">lib/site/sections.ts</code>:
            </p>
            <ol className="list-decimal pl-5">
              {SECTIONS.map((section) => (
                <li key={section.id}>{section.label}</li>
              ))}
            </ol>
          </div>
        </div>
      </GallerySection>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Gallery scaffolding                                                 */
/* ------------------------------------------------------------------ */

const RADIUS_PX = { sm: "12px", md: "16px", lg: "24px" } as const;
const SPACING_STEPS = [1, 2, 3, 4, 6, 8, 12, 16, 20, 24] as const;
const BUTTON_VARIANTS = ["primary", "secondary", "ghost", "link"] as const;
const CHIP_TONES: ChipTone[] = ["neutral", "sage", "clay", "info", "success", "warning", "danger"];

const TOKEN_GROUPS = [
  {
    heading: "Core",
    names: [
      "--bg",
      "--surface",
      "--surface-raised",
      "--border",
      "--text",
      "--text-muted",
      "--sage",
      "--sage-ink",
      "--clay",
    ],
  },
  {
    heading: "Derived",
    names: [
      "--border-strong",
      "--sage-ink-hover",
      "--sage-ink-pressed",
      "--on-sage-ink",
      "--sage-subtle",
      "--clay-subtle",
      "--clay-ink",
      "--focus-ring",
    ],
  },
  {
    heading: "Status",
    names: [
      "--info",
      "--info-subtle",
      "--success",
      "--success-subtle",
      "--warning",
      "--warning-subtle",
      "--danger",
      "--danger-subtle",
    ],
  },
  { heading: "Effects", names: ["--overlay", "--selection-bg", "--selection-text"] },
] as const;

const TYPE_STEPS = [
  {
    name: "display",
    className: "font-serif text-display leading-none",
    sample: "A quiet afternoon",
  },
  { name: "4xl", className: "font-serif text-4xl leading-tight", sample: "A quiet afternoon" },
  { name: "3xl", className: "font-serif text-3xl leading-tight", sample: "Establishing shot" },
  { name: "2xl", className: "font-serif text-2xl leading-tight", sample: "Section title" },
  { name: "xl", className: "font-serif text-xl leading-snug", sample: "Sub-section heading" },
  {
    name: "lg",
    className: "font-sans text-lg leading-normal",
    sample: "A lede paragraph in DM Sans",
  },
  {
    name: "base",
    className: "font-sans text-base leading-body",
    sample: "Body copy at sixteen to seventeen and a half pixels.",
  },
  {
    name: "sm",
    className: "font-sans text-sm leading-normal",
    sample: "Caption and metadata text.",
  },
  {
    name: "xs · mono",
    className: "mono-label text-clay-ink",
    sample: "Confidence: high · tlp:clear",
  },
  { name: "hand", className: "font-hand text-2xl leading-none", sample: "a rare handwritten note" },
] as const;

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function GallerySection({
  index,
  title,
  children,
}: {
  readonly index: string;
  readonly title: string;
  readonly children: ReactNode;
}) {
  const id = `design-${index}`;
  return (
    <section aria-labelledby={id} className="flex flex-col gap-6 border-t border-line pt-10">
      <div className="flex flex-col gap-1">
        <p className="mono-label text-clay-ink">{index}</p>
        <h2 id={id} className="font-serif text-2xl leading-tight font-medium text-ink">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

/** Holds the hover or pressed state on its children, for display only. */
function Force({
  state,
  children,
}: {
  readonly state: "hover" | "active";
  readonly children: ReactNode;
}) {
  return (
    <div
      data-force-hover={state === "hover" ? "" : undefined}
      data-force-active={state === "active" ? "" : undefined}
      className="inline-block"
    >
      {children}
    </div>
  );
}

function SwatchGroup({
  heading,
  theme,
}: {
  readonly heading: string;
  readonly theme: "light" | "dark";
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="mono-label text-ink-muted">{heading}</p>
      <div className="flex flex-col gap-6 rounded-md border border-line p-5">
        {TOKEN_GROUPS.map((group) => (
          <div key={group.heading} className="flex flex-col gap-3">
            <p className="text-sm font-medium text-ink">{group.heading}</p>
            <ul className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              {group.names.map((name) => (
                <Swatch key={name} name={name} theme={theme} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function Swatch({ name, theme }: { readonly name: string; readonly theme: "light" | "dark" }) {
  const value = TOKENS[theme][name] ?? TOKENS.light[name];
  if (value === undefined) throw new Error(`Design token ${name} does not exist`);
  return (
    <li className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="size-9 shrink-0 rounded-sm border border-line shadow-sm"
        style={{ backgroundColor: value }}
      />
      <span className="flex min-w-0 flex-col">
        <code className="truncate font-mono text-sm text-ink">{name}</code>
        <span className="truncate mono-label text-ink-muted">{value}</span>
      </span>
    </li>
  );
}

function TypeSpecimen() {
  return (
    <dl className="flex flex-col divide-y divide-line">
      {TYPE_STEPS.map((step) => (
        <Fragment key={step.name}>
          <dt className="mt-4 mono-label text-ink-muted">{step.name}</dt>
          <dd className={cn("mt-1 text-ink", step.className)}>{step.sample}</dd>
        </Fragment>
      ))}
    </dl>
  );
}
