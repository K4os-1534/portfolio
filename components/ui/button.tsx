import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/cn";

/**
 * THE button system: four variants, three sizes. Nothing else on the site
 * may look like a button without being one of these.
 *
 * Sizes: `sm` is the compact look but, like every control, still meets the
 * 44px tap-target floor. `md` is the default.
 */

export type ButtonVariant = "primary" | "secondary" | "ghost" | "link";

export type ButtonSize = "sm" | "md" | "lg";

interface VariantClasses {
  /** Classes the variant always has. */
  readonly base: string;
  /** Hover classes, exactly as the component applies them. */
  readonly hover: string;
  /** Pressed classes, exactly as the component applies them. */
  readonly active: string;
}

const VARIANTS: Record<ButtonVariant, VariantClasses> = {
  // Deep sage with a cream label: the one filled button. Draws the eye
  // without being loud.
  primary: {
    base: "bg-sage-ink text-on-sage-ink shadow-sm",
    hover: "hover:bg-sage-ink-hover hover:shadow-md",
    active: "active:bg-sage-ink-pressed",
  },
  // Raised paper with a visible edge.
  secondary: {
    base: "border border-line-strong bg-surface-raised text-ink",
    hover: "hover:shadow-sm hover:bg-surface",
    active: "active:translate-y-px",
  },
  // Quiet; reveals itself on hover.
  ghost: {
    base: "text-ink",
    hover: "hover:bg-sage-subtle",
    active: "active:bg-sage-subtle/70",
  },
  // Inline text link. No box, so it is exempt from the box's minimum height.
  link: {
    base: "h-auto min-h-0 px-0 text-sage-ink underline decoration-clay decoration-2 underline-offset-4",
    hover: "hover:text-ink hover:decoration-clay-ink",
    active: "",
  },
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "tab-target gap-1.5 px-3.5 text-sm",
  md: "min-h-12 gap-2 px-5 text-base",
  lg: "min-h-14 gap-2.5 px-6 text-lg",
};

const BASE_CLASSES = cn(
  "relative inline-flex items-center justify-center rounded-sm font-medium select-none",
  "transition-[background-color,border-color,color,box-shadow,transform] duration-fast ease-gentle",
  "disabled:pointer-events-none disabled:opacity-50",
);

/** The classes for a variant and size. Exported so `/design` can show them honestly. */
export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md"): string {
  const { base, hover, active } = VARIANTS[variant];
  return cn(BASE_CLASSES, base, hover, active, SIZE_CLASSES[size]);
}

interface ButtonStyleProps {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  /** An icon or short label shown before the text. */
  readonly icon?: ReactNode;
  /** An icon shown after the text. */
  readonly iconAfter?: ReactNode;
  /** Shows a busy indicator, sets `aria-busy` and disables the control. */
  readonly loading?: boolean;
  readonly className?: string;
  readonly children?: ReactNode;
}

export type ButtonProps = ButtonStyleProps & Omit<ComponentProps<"button">, keyof ButtonStyleProps>;

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconAfter,
  loading = false,
  className,
  children,
  type = "button",
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonClasses(variant, size), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <Spinner /> : icon}
      {children}
      {loading ? null : iconAfter}
      {loading ? (
        <span className="sr-only" role="status">
          Loading
        </span>
      ) : null}
    </button>
  );
}

export type ButtonLinkProps = ButtonStyleProps &
  Omit<ComponentProps<"a">, keyof ButtonStyleProps | "href"> & {
    readonly href: string;
  };

/**
 * A button that navigates. Internal paths render through Next's `Link`;
 * anything else is a plain anchor. External links open safely.
 */
export function ButtonLink({
  variant = "primary",
  size = "md",
  icon,
  iconAfter,
  loading = false,
  className,
  children,
  href,
  target,
  rel,
  ...rest
}: ButtonLinkProps) {
  const classes = cn(buttonClasses(variant, size), className);
  const content = (
    <>
      {loading ? <Spinner /> : icon}
      {children}
      {loading ? null : iconAfter}
    </>
  );

  if (isInternalHref(href)) {
    return (
      <Link
        href={href}
        data-ink-link={variant === "link" ? "" : undefined}
        className={classes}
        aria-busy={loading || undefined}
        {...rest}
      >
        {content}
      </Link>
    );
  }

  const openInNewTab = target === "_blank";
  return (
    <a
      href={href}
      data-ink-link={variant === "link" ? "" : undefined}
      target={target}
      rel={openInNewTab ? (rel ?? "noopener noreferrer") : rel}
      className={classes}
      aria-busy={loading || undefined}
      {...rest}
    >
      {content}
    </a>
  );
}

/** Internal navigation: a path on this origin, not a protocol-relative URL. */
export function isInternalHref(href: string): boolean {
  return href.startsWith("/") && !href.startsWith("//");
}

/** Small busy indicator. Stands still when motion is off. */
function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent [animation-play-state:var(--motion-allowed)]"
    />
  );
}
