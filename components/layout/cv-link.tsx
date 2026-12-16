import { buttonClasses } from "@/components/ui/button";

export function CvLink({ sample = false }: { sample?: boolean }) {
  return (
    <a data-motion-sparkle href="/cv" className={buttonClasses("ghost")}>
      Download CV{sample && <span className="mono-label text-ink-muted">Sample PDF</span>}
    </a>
  );
}
