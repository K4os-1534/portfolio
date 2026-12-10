import type { ReactNode } from "react";
import { MotionTarget } from "./target";

export function AvatarFrame({
  children,
  blinkLayer,
}: {
  children: ReactNode;
  blinkLayer?: ReactNode;
}) {
  return (
    <MotionTarget
      as="div"
      aria-hidden="true"
      data-ambient="avatar"
      className="relative grid size-20 place-items-center overflow-hidden rounded-lg border border-line-strong bg-sage-subtle text-sage-ink"
    >
      {children}
      {blinkLayer && (
        <span data-avatar-blink className="pointer-events-none absolute inset-0">
          {blinkLayer}
        </span>
      )}
    </MotionTarget>
  );
}
