import { Icon } from "@/components/ui/icon";
import { buttonClasses } from "@/components/ui/button";

export function CvLink({ sample = false }: { sample?: boolean }) {
  return (
    <a data-motion-sparkle href="/cv" className={buttonClasses("ghost")}>
      <Icon name="download" className="size-4" />
      Download CV{sample && <span className="mono-label">Sample PDF</span>}
    </a>
  );
}
