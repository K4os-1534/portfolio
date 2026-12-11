import type { ComponentProps } from "react";

import { cn } from "@/lib/cn";

/**
 * THE chip. One shape, one size, seven tones.
 *
 * `Chip` is a static label (a tag, a tactic, a confidence word).
 * `ChipButton` is the filterable version: a toggle with `aria-pressed`. Its
 * visual height stays 32px, and an invisible pseudo-element grows the hit
 * area to the 44px tap-target floor.
 */

export type ChipTone = "neutral" | "ember" | "clay" | "info" | "success" | "warning" | "danger";

const TONE_CLASSES: Record<ChipTone, string> = {
  neutral: "border border-line bg-surface text-ink-muted",
  ember: "bg-ember-wash text-ember-wash-ink",
  clay: "bg-clay-subtle text-clay-ink",
  info: "bg-info-subtle text-info",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-subtle text-danger",
};

const CHIP_CLASSES = cn(
  "mono-label inline-flex max-w-full items-center gap-1.5 rounded-sm px-2.5 py-1",
);

export type ChipProps = ComponentProps<"span"> & { readonly tone?: ChipTone };

export function Chip({ tone = "neutral", className, ...rest }: ChipProps) {
  return <span className={cn(CHIP_CLASSES, TONE_CLASSES[tone], className)} {...rest} />;
}

export type ChipButtonProps = ComponentProps<"button"> & {
  readonly tone?: ChipTone;
  /** Whether the filter is currently applied. */
  readonly pressed: boolean;
};

export function ChipButton({
  tone = "neutral",
  pressed,
  className,
  type = "button",
  ...rest
}: ChipButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      className={cn(
        CHIP_CLASSES,
        // The hit area extends 6px above and below the visual chip.
        "relative after:absolute after:-inset-x-1.5 after:-inset-y-1.5 after:content-['']",
        "cursor-pointer transition-[background-color,color,box-shadow] duration-fast ease-gentle",
        "active:translate-y-px disabled:pointer-events-none disabled:opacity-50",
        pressed
          ? cn("shadow-sm", TONE_CLASSES[tone])
          : cn(
              "border border-line bg-surface-raised text-ink-muted",
              "hover:border-line-strong hover:bg-ember-wash hover:text-ink",
            ),
        className,
      )}
      {...rest}
    />
  );
}
