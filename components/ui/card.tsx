import type { ComponentProps, ElementType, ReactNode } from "react";

import { MotionTarget } from "@/components/motion/target";
import { cn } from "@/lib/cn";

/**
 * THE card anatomy. Every card on the site is this structure:
 *
 *   <Card>            paper: raised surface, 1px border, 16px radius
 *     <Card.Header>    meta line + serif title
 *     <Card.Body>      the content
 *     <Card.Footer>    links, tags, actions
 *   </Card>
 *
 * `interactive` adds the soft hover lift. Reserve it for cards that are
 * themselves clickable or contain one primary action.
 */
export type CardProps = {
  /** The element to render, e.g. `"li"` inside a list. */
  readonly as?: ElementType;
  readonly interactive?: boolean;
  readonly className?: string;
  readonly children: ReactNode;
};

const CARD_CLASSES = cn(
  "flex flex-col gap-4 overflow-hidden rounded-md border border-line bg-surface shadow-sm",
);
export function Card({ as: Tag = "article", interactive = false, className, children }: CardProps) {
  const classes = cn(CARD_CLASSES, className);
  if (typeof Tag !== "string") return <Tag className={classes}>{children}</Tag>;
  return (
    <MotionTarget
      as={Tag}
      data-reveal
      data-hover-card={interactive ? "primary" : ""}
      className={classes}
    >
      {children}
    </MotionTarget>
  );
}

Card.Header = function CardHeader({ className, ...rest }: ComponentProps<"header">) {
  return (
    <header
      className={cn("flex flex-col gap-1.5 px-5 pt-5 sm:px-6 sm:pt-6", className)}
      {...rest}
    />
  );
};

Card.Body = function CardBody({ className, ...rest }: ComponentProps<"div">) {
  return <div className={cn("flex flex-1 flex-col gap-3 px-5 sm:px-6", className)} {...rest} />;
};

Card.Footer = function CardFooter({ className, ...rest }: ComponentProps<"footer">) {
  return (
    <footer
      className={cn("flex flex-wrap items-center gap-2 px-5 pb-5 sm:px-6 sm:pb-6", className)}
      {...rest}
    />
  );
};

/** The serif card title. */
export function CardTitle({
  as: Heading = "h3",
  className,
  ...rest
}: ComponentProps<"h3"> & { as?: "h2" | "h3" }) {
  return (
    <Heading
      className={cn("font-serif text-lg leading-snug font-medium text-ink", className)}
      {...rest}
    />
  );
}

/** The small mono line above a card title: an id, a date, a category. */
export function CardMeta({ className, ...rest }: ComponentProps<"p">) {
  return <p className={cn("mono-label text-ink-muted", className)} {...rest} />;
}
