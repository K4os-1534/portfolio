"use client";

import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { frameBudget, particleCounts, PARTICLE_LIMIT } from "@/lib/motion/budget";
import { motionAllowed, observeMotion } from "@/lib/motion/preferences";
import { resolveSky, skyTravel } from "@/lib/motion/sky";
import { useMotionTarget } from "./target";

export function SkyBand({ children }: { children: ReactNode }) {
  const bandRef = useRef<HTMLDivElement>(null);
  const register = useMotionTarget<HTMLDivElement>();
  const setBand = useCallback(
    (element: HTMLDivElement | null) => {
      bandRef.current = element;
      return register(element);
    },
    [register],
  );
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const band = bandRef.current;
    const canvas = canvasRef.current;
    if (!band || !canvas) return;
    function updateSky() {
      const override = new URLSearchParams(window.location.search).get("sky");
      band!.dataset.sky = resolveSky(
        new Date().getHours(),
        override,
        process.env.NODE_ENV === "development",
      );
    }
    updateSky();
    const clock = window.setInterval(updateSky, 60_000);
    const context = canvas.getContext("2d");
    if (
      !context ||
      typeof IntersectionObserver === "undefined" ||
      typeof ResizeObserver === "undefined"
    )
      return () => window.clearInterval(clock);

    const small = matchMedia("(max-width: 767px), (pointer: coarse)");
    const pool = Array.from({ length: PARTICLE_LIMIT }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 1 + Math.random() * 2.2,
      phase: Math.random() * 6.28,
      speed: 0.65 + Math.random() * 0.65,
    }));
    let count = particleCounts(small.matches, false, false);
    let width = 0,
      height = 0,
      offset = 0,
      screenTop = 0;
    let frame = 0,
      last = 0,
      elapsed = 0;
    let lastDraw = 0;
    let travel = 0;
    let shown = false,
      degraded = false;
    let petal = "",
      glow = "",
      streak = "";
    let sample = frameBudget();

    function measure() {
      const rect = band!.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      offset = rect.top + window.scrollY;
      screenTop = window.scrollY;
      const scale = Math.min(
        window.devicePixelRatio || 1,
        600 / Math.max(1, width),
        120 / Math.max(1, height),
      );
      canvas!.width = Math.max(1, Math.round(width * scale));
      canvas!.height = Math.max(1, Math.round(height * scale));
      context!.setTransform(scale, 0, 0, scale, 0, 0);
    }
    function palette() {
      const css = getComputedStyle(band!);
      petal = css.getPropertyValue("--sky-petal").trim();
      glow = css.getPropertyValue("--sky-glow").trim();
      streak = css.getPropertyValue("--sky-rain").trim();
    }
    function capacity() {
      count = particleCounts(
        small.matches,
        document.documentElement.dataset.theme === "dark",
        degraded,
      );
      band!.dataset.particleCount = String(count.petals + count.fireflies + count.rain);
      band!.dataset.fireflyCount = String(count.fireflies);
      band!.dataset.rainCount = String(count.rain);
      band!.dataset.motionQuality = degraded ? "reduced" : "full";
    }
    function draw(now: number) {
      const ms = last ? now - last : 16.67;
      last = now;
      elapsed += Math.min(ms, 40) / 1000;
      const report = sample(ms);
      if (report) {
        if (process.env.NODE_ENV === "development")
          console.debug(
            `Sky: ${report.meanMs.toFixed(1)} ms per frame, ${report.slow}/${report.frames} slow frames`,
          );
        if (!degraded && report.degrade) {
          degraded = true;
          capacity();
        }
      }

      const nextTravel = small.matches || degraded ? 0 : skyTravel(offset - screenTop, height);
      if (nextTravel !== travel) {
        travel = nextTravel;
        band!.style.setProperty("--sky-travel", travel + "px");
      }
      frame = requestAnimationFrame(draw);
      // Keep slow particles smooth while leaving time for scrolling and text.
      if (lastDraw && now - lastDraw < (degraded ? 40 : 31)) return;
      lastDraw = now;

      const ctx = context!;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = petal;
      ctx.globalAlpha = 0.48;
      for (let i = 0; i < count.petals; i++) {
        const p = pool[i]!;
        ctx.beginPath();
        const x = ((p.x + elapsed * p.speed * 0.035) % 1) * width;
        const y =
          ((p.y + elapsed * p.speed * 0.024) % 1) * height + Math.sin(elapsed + p.phase) * 4;
        ctx.ellipse(x, y, p.size * 1.45, p.size * 0.65, elapsed * 0.28 + p.phase, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = glow;
      for (let i = count.petals; i < count.petals + count.fireflies; i++) {
        const p = pool[i]!;
        const x = p.x * width * 0.92 + Math.sin(elapsed * 0.65 + p.phase) * 15 + 12;
        const y = p.y * height * 0.65 + Math.cos(elapsed * 0.5 + p.phase) * 10 + 18;
        const pulse = 0.5 + 0.5 * Math.sin(elapsed + p.phase);
        ctx.globalAlpha = 0.11 + pulse * 0.12;
        ctx.beginPath();
        ctx.arc(x, y, p.size * 2.15, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.28 + pulse * 0.47;
        ctx.beginPath();
        ctx.arc(x, y, p.size * 0.63, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = streak;
      ctx.fillStyle = streak;
      ctx.lineWidth = 1;
      for (
        let i = count.petals + count.fireflies;
        i < count.petals + count.fireflies + count.rain;
        i++
      ) {
        const p = pool[i]!;
        const y = ((p.y + elapsed * p.speed * 0.29) % 1) * height;
        const x = p.x * width - y * 0.08;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - 1.7, y + 9 + p.size * 3);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x - 1.7, y + 9 + p.size * 3, 1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    function stopDrawing() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      lastDraw = 0;
      travel = 0;
      sample = frameBudget();
      band!.removeAttribute("data-canvas-running");
      band!.style.removeProperty("--sky-travel");
      context!.clearRect(0, 0, width, height);
    }
    function reconcile() {
      updateSky();
      palette();
      capacity();
      if (!shown || !motionAllowed() || width === 0) stopDrawing();
      else if (!frame) {
        band!.setAttribute("data-canvas-running", "");
        frame = requestAnimationFrame(draw);
      }
    }
    function trackScroll() {
      screenTop = window.scrollY;
    }
    const location = new IntersectionObserver(([entry]) => {
      shown = Boolean(entry?.isIntersecting);
      if (shown) trackScroll();
      reconcile();
    });
    const resize = new ResizeObserver(() => {
      measure();
      reconcile();
    });
    resize.observe(band);
    location.observe(band);
    const stop = observeMotion(reconcile);
    small.addEventListener("change", reconcile);
    window.addEventListener("scroll", trackScroll, { passive: true });
    return () => {
      stopDrawing();
      stop();
      resize.disconnect();
      location.disconnect();
      small.removeEventListener("change", reconcile);
      window.removeEventListener("scroll", trackScroll);
      window.clearInterval(clock);
    };
  }, []);

  return (
    <div
      ref={setBand}
      data-sky="morning"
      data-ambient="sky"
      className="relative h-28 w-full overflow-hidden rounded-md sm:h-40"
    >
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full"
      />
    </div>
  );
}
