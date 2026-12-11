import { buttonClasses } from "@/components/ui/button";

export function CvLink() {
  return (
    <a href="/cv" className={buttonClasses("ghost")}>
      Download CV
    </a>
  );
}
