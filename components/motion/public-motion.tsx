"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { usePreferences } from "@/components/providers/preferences-provider";
import { roomGaze } from "@/lib/motion/room-gaze";
import { createWind } from "@/lib/motion/wind";

export function PublicMotion() {
  const pathname = usePathname();
  const { resolvedMotion } = usePreferences();
  const degraded = useRef(false);

  useEffect(() => {
    const main = document.querySelector<HTMLElement>("#main-content");
    // Next can retain an inactive Home tree while another route is visible.
    const room = pathname === "/" ? main?.querySelector<HTMLElement>("[data-room-hero]") : null;
    if (!main || resolvedMotion === "off" || !("IntersectionObserver" in window)) return;

    const desktop = window.matchMedia("(min-width: 64rem) and (pointer: fine) and (hover: hover)");
    const wind = createWind();
    const gaze = room ? roomGaze(room) : null;
    const reveals = new Map<Element, Animation>();
    const seen = new WeakSet<Element>();
    let visible = false;
    let frame = 0;
    let previous = 0;
    let elapsed = 0;
    let sampleSum = 0;
    let samples = 0;
    let slowFrames = 0;
    let lastWind = "";
    let reportedTiming = false;
    let pointerX = 0;
    let pointerY = 0;
    let x = 0;
    let y = 0;

    const resetPointer = () => {
      gaze?.center();
      pointerX = 0;
      pointerY = 0;
      x = 0;
      y = 0;
      room?.style.removeProperty("--room-x");
      room?.style.removeProperty("--room-y");
    };

    const update = (time: number) => {
      const delta = previous ? time - previous : 0;
      previous = time;
      elapsed += Math.min(delta, 50);

      if (delta && !degraded.current && elapsed > 800) {
        samples++;
        sampleSum += delta;
        if (delta > 25) slowFrames++;
        if (samples === 60) {
          if (process.env.NODE_ENV === "development" && (!reportedTiming || slowFrames >= 8)) {
            reportedTiming = true;
            console.debug("Portfolio motion frame timing", (sampleSum / samples).toFixed(1), "ms");
          }
          if (slowFrames >= 8) {
            degraded.current = true;
            main.dataset.motionQuality = "low";
            resetPointer();
          }
          sampleSum = samples = slowFrames = 0;
        }
      }

      gaze?.tick(elapsed, degraded.current);
      const breeze = wind(elapsed).toFixed(2);
      if (breeze !== lastWind) {
        main.style.setProperty("--wind", breeze);
        lastWind = breeze;
      }
      if (room && desktop.matches && !degraded.current) {
        if (Math.abs(x - pointerX) > 0.025 || Math.abs(y - pointerY) > 0.025) {
          x += (pointerX - x) * 0.09;
          y += (pointerY - y) * 0.09;
          room.style.setProperty("--room-x", `${x.toFixed(2)}px`);
          room.style.setProperty("--room-y", `${y.toFixed(2)}px`);
        }
      }
      frame = requestAnimationFrame(update);
    };

    const sync = () => {
      const running = visible && !document.hidden;
      main.dataset.motionRunning = running ? "true" : "false";
      document.documentElement.toggleAttribute("data-motion-visible", !document.hidden);
      if (running && !frame) {
        frame = requestAnimationFrame(update);
      } else if (!running && frame) {
        cancelAnimationFrame(frame);
        frame = previous = 0;
      }
      if (document.hidden) {
        for (const animation of reveals.values()) animation.cancel();
        reveals.clear();
      }
    };

    function point(event: PointerEvent) {
      if (
        !room ||
        !visible ||
        !desktop.matches ||
        degraded.current ||
        event.pointerType !== "mouse"
      )
        return;
      gaze?.point(event.clientX, event.clientY);
      const rect = room.getBoundingClientRect();
      pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
      pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
    }

    const settlePointer = () => {
      gaze?.center();
      pointerX = pointerY = 0;
    };

    main.dataset.motionReady = "";
    if (degraded.current) main.dataset.motionQuality = "low";
    const ambientObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (!visible) resetPointer();
      sync();
    });
    if (room) ambientObserver.observe(room);
    else sync();

    // Entries start from their normal server-rendered styles. Canceling an
    // animation also restores those styles, including when links receive focus.
    const revealObserver = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) {
            reveals.get(target)?.cancel();
            reveals.delete(target);
            continue;
          }
          if (seen.has(target) || document.hidden || degraded.current) continue;
          seen.add(target);
          const animation = target.animate(
            [
              { translate: "0 7px", opacity: 0.99 },
              { translate: "0 0", opacity: 1 },
            ],
            { duration: 420, easing: "cubic-bezier(.22, 1, .36, 1)" },
          );
          reveals.set(target, animation);
          animation.onfinish = () => reveals.delete(target);
        }
      },
      { threshold: 0.08 },
    );
    // Only material just below the fold reveals. The opening content paints normally.
    main.querySelectorAll("[data-scroll-reveal]").forEach((element) => {
      if (element.getBoundingClientRect().top >= window.innerHeight)
        revealObserver.observe(element);
    });
    const focus = (event: FocusEvent) => {
      for (const [element, animation] of reveals) {
        if (event.target instanceof Node && element.contains(event.target)) {
          animation.cancel();
          reveals.delete(element);
        }
      }
    };

    document.addEventListener("visibilitychange", sync);
    main.addEventListener("focusin", focus);
    room?.addEventListener("pointermove", point, { passive: true });
    room?.addEventListener("pointerleave", settlePointer);
    desktop.addEventListener("change", resetPointer);

    return () => {
      cancelAnimationFrame(frame);
      for (const animation of reveals.values()) animation.cancel();
      gaze?.dispose();
      ambientObserver.disconnect();
      revealObserver.disconnect();
      document.removeEventListener("visibilitychange", sync);
      main.removeEventListener("focusin", focus);
      room?.removeEventListener("pointermove", point);
      room?.removeEventListener("pointerleave", settlePointer);
      desktop.removeEventListener("change", resetPointer);
      resetPointer();
      document.documentElement.removeAttribute("data-motion-visible");
      delete main.dataset.motionRunning;
      delete main.dataset.motionReady;
      delete main.dataset.motionQuality;
      main.style.removeProperty("--wind");
    };
  }, [pathname, resolvedMotion]);

  return null;
}
