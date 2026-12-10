"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { animate } from "motion/mini";
import { motionAllowed, observeMotion } from "@/lib/motion/preferences";

import { MotionTargets } from "./target";
const REVEAL = "[data-reveal]";

export function MotionScope({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const registered = useRef(new Set<Element>());
  const observeTarget = useRef<((element: Element, attached: boolean) => void) | null>(null);
  const register = useCallback((element: Element) => {
    registered.current.add(element);
    observeTarget.current?.(element, true);
    return () => {
      registered.current.delete(element);
      observeTarget.current?.(element, false);
    };
  }, []);
  useEffect(() => {
    const scope = root.current;
    if (!scope || typeof IntersectionObserver === "undefined") return;
    const inView = new Set<Element>();
    const seen = new WeakSet<Element>();
    const playing = new Map<Element, ReturnType<typeof animate>>();
    const style = getComputedStyle(document.documentElement);
    const duration = Number.parseFloat(style.getPropertyValue("--reveal-time")) / 1000 || 0.42;
    const points = style
      .getPropertyValue("--ease-out-soft")
      .match(/[\d.]+/g)
      ?.map(Number);
    const ease: [number, number, number, number] | "easeOut" =
      points?.length === 4 ? [points[0]!, points[1]!, points[2]!, points[3]!] : "easeOut";
    const travel = style.getPropertyValue("--reveal-distance").trim();
    let allowed = motionAllowed();

    function reveal(element: Element, index: number) {
      if (!allowed || seen.has(element) || !element.matches(REVEAL)) return;
      seen.add(element);
      element.setAttribute("data-revealed", "");
      const animation = animate(
        element,
        {
          // Keep the focus reveal's text contrast intact while it moves.
          opacity: [0.99, 1],
          transform: [`translateY(${travel})`, "translateY(0)"],
          filter: ["blur(1px)", "blur(0px)"],
        },
        { duration, ease, delay: Math.min(index, 4) * 0.035 },
      );
      playing.set(element, animation);
      void animation.then(() => {
        if (playing.get(element) === animation) playing.delete(element);
      });
    }
    function reconcile() {
      const visible = document.visibilityState === "visible";
      allowed = motionAllowed();
      scope!.dataset.motionVisible = String(visible);
      for (const [element, animation] of playing) {
        if (document.documentElement.dataset.motion !== "on") {
          animation.cancel();
          playing.delete(element);
        } else if (visible && inView.has(element)) animation.play();
        else animation.pause();
      }
      if (allowed) [...inView].forEach(reveal);
    }
    const sections = new IntersectionObserver(
      (entries) => {
        let index = 0;
        for (const entry of entries) {
          const element = entry.target;
          if (entry.isIntersecting) {
            inView.add(element);
            element.setAttribute("data-in-view", "true");
            if (allowed) playing.get(element)?.play();
            if (element.matches(REVEAL)) reveal(element, index++);
          } else {
            inView.delete(element);
            element.removeAttribute("data-in-view");
            playing.get(element)?.pause();
          }
        }
      },
      { threshold: 0.03 },
    );

    const targets = registered.current;
    for (const element of targets) sections.observe(element);
    observeTarget.current = (element, attached) => {
      if (attached) {
        sections.observe(element);
        return;
      }
      sections.unobserve(element);
      playing.get(element)?.cancel();
      playing.delete(element);
      inView.delete(element);
      element.removeAttribute("data-in-view");
    };
    const stop = observeMotion(reconcile);
    return () => {
      observeTarget.current = null;
      sections.disconnect();
      stop();
      for (const animation of playing.values()) animation.cancel();
      for (const element of targets) element.removeAttribute("data-in-view");
      delete scope.dataset.motionVisible;
    };
  }, []);

  return (
    <MotionTargets.Provider value={register}>
      <div ref={root} data-public-shell className="flex flex-1 flex-col">
        {children}
      </div>
    </MotionTargets.Provider>
  );
}
