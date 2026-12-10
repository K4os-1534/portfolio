"use client";

import { useEffect, useRef, useState } from "react";
import Giscus from "@giscus/react";
import { usePreferences } from "@/components/providers/preferences-provider";
import type { commentConfig } from "@/lib/blog/comments";

export function ReportComments({
  config,
}: {
  config: NonNullable<ReturnType<typeof commentConfig>>;
}) {
  const { resolvedTheme } = usePreferences();
  const region = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!region.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(region.current);
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={region} data-report-comments="" className="mt-8 min-h-24" aria-label="Comments">
      <h2 className="font-serif text-2xl">Comments</h2>
      {visible && (
        <Giscus {...config} mapping="pathname" strict="1" theme={resolvedTheme} loading="lazy" />
      )}
    </section>
  );
}
