export const MOTION_ATTRIBUTE = "data-motion";
export type MotionChoice = "on" | "off";

export function resolveMotion(systemPrefersReducedMotion: boolean): MotionChoice {
  return systemPrefersReducedMotion ? "off" : "on";
}
