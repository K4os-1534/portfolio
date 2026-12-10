"use client";

import { useEffect, useRef } from "react";
import { motionAllowed, observeMotion } from "@/lib/motion/preferences";

export function CursorLight() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const light = ref.current;
    if (!light) return;
    const pointer = matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)");
    let frame = 0,
      x = 0,
      y = 0,
      targetX = 0,
      targetY = 0;
    let attached = false;

    function paint() {
      frame = 0;
      x += (targetX - x) * 0.22;
      y += (targetY - y) * 0.22;
      light!.style.transform = `translate3d(${x}px,${y}px,0)`;
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.8) frame = requestAnimationFrame(paint);
    }
    function clear() {
      cancelAnimationFrame(frame);
      frame = 0;
      light!.removeAttribute("data-cursor-active");
    }
    function move(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!light!.hasAttribute("data-cursor-active")) {
        x = targetX;
        y = targetY;
        light!.setAttribute("data-cursor-active", "");
      }
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function sync() {
      const active = pointer.matches && motionAllowed();
      if (active === attached) return;
      attached = active;
      if (active) {
        document.addEventListener("pointermove", move, { passive: true });
        document.documentElement.addEventListener("pointerleave", clear);
      } else {
        document.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", clear);
        clear();
      }
    }
    const stop = observeMotion(sync);
    pointer.addEventListener("change", sync);
    return () => {
      stop();
      pointer.removeEventListener("change", sync);
      document.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", clear);
      clear();
    };
  }, []);
  return <div ref={ref} aria-hidden="true" data-cursor-light />;
}
