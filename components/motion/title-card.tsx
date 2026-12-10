"use client";

import { useEffect, useRef } from "react";
import { motionAllowed, observeMotion } from "@/lib/motion/preferences";

const sessionKey = "k4os-title-card";
let handled = false;

export function TitleCard() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const card = ref.current;
    const hero = document.getElementById("summary");
    if (
      !card ||
      !hero ||
      handled ||
      !motionAllowed() ||
      typeof IntersectionObserver === "undefined"
    )
      return;
    try {
      if (sessionStorage.getItem(sessionKey)) return;
    } catch {
      // The module-local guard still holds during client navigation.
    }
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        if (handled || !motionAllowed()) return;
        const bounds = hero.getBoundingClientRect();
        if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
        handled = true;
        try {
          sessionStorage.setItem(sessionKey, "shown");
        } catch {
          /* storage is optional */
        }
        card.setAttribute("data-title-active", "");
      });
    });
    const clear = () => card.removeAttribute("data-title-active");
    const visibility = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) clear();
    });
    visibility.observe(hero);
    const stop = observeMotion(() => {
      if (document.documentElement.dataset.motion !== "on") clear();
    });
    card.addEventListener("animationend", clear);
    return () => {
      cancelAnimationFrame(frame);
      card.removeEventListener("animationend", clear);
      visibility.disconnect();
      stop();
      clear();
    };
  }, []);
  return (
    <svg ref={ref} aria-hidden="true" data-title-card viewBox="0 0 450 72">
      <rect
        x="4"
        y="4"
        width="442"
        height="64"
        rx="15"
        fill="var(--surface)"
        stroke="var(--line-strong)"
      />
      <text x="225" y="46" textAnchor="middle" fill="var(--text)">
        K4os: Red Team Operator
      </text>
    </svg>
  );
}
