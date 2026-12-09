"use client";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { SECTIONS } from "@/lib/site/sections";

const ActiveSection = createContext<string | null>(null);
export function useActiveSection() {
  return useContext(ActiveSection);
}
export function ScrollSpy({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (pathname !== "/" || !("IntersectionObserver" in window)) return;
    const sections = SECTIONS.map((s) => document.getElementById(s.id)).filter((el) => el !== null);
    const update = () => {
      const line = window.innerHeight * 0.3;
      const current = sections.filter((el) => el.getBoundingClientRect().top <= line).at(-1);
      setActive((current ?? sections[0])?.id ?? null);
    };
    let observer: IntersectionObserver;
    function observeViewport() {
      observer?.disconnect();
      // Percentage root margins resolve against the viewport width. Use pixels
      // to keep the activation line at the same height on wide screens.
      const bottomMargin = Math.round(window.innerHeight * 0.7);
      observer = new IntersectionObserver(update, { rootMargin: `0px 0px -${bottomMargin}px 0px` });
      sections.forEach((section) => observer.observe(section));
      update();
    }
    observeViewport();
    window.addEventListener("resize", observeViewport);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", observeViewport);
    };
  }, [pathname]);
  return (
    <ActiveSection.Provider value={pathname === "/" ? active : null}>
      {children}
    </ActiveSection.Provider>
  );
}
