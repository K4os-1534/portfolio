import { cn } from "@/lib/cn";
import { MotionToggle } from "@/components/ui/motion-toggle";
import { ThemeToggle } from "@/components/ui/theme-toggle";

/** The theme and animation controls, laid out identically wherever they appear. */
export function PreferenceControls({ className }: { readonly className?: string }) {
  return (
    <div className={cn("flex flex-col items-start gap-3", className)}>
      <ThemeToggle />
      <MotionToggle />
    </div>
  );
}
