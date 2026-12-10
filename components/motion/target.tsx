"use client";

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  type ComponentPropsWithoutRef,
  type JSX,
} from "react";

export const MotionTargets = createContext<((element: Element) => () => void) | null>(null);

export function useMotionTarget<T extends Element>() {
  const register = useContext(MotionTargets);
  // Wait for the element's own hydration before setting any visibility attributes.
  return useCallback(
    (element: T | null) => (element ? register?.(element) : undefined),
    [register],
  );
}

export function MotionTarget<Tag extends keyof JSX.IntrinsicElements>({
  as,
  ...props
}: { as: Tag } & ComponentPropsWithoutRef<Tag>) {
  const ref = useMotionTarget<Element>();
  return createElement(as, { ...props, ref });
}
