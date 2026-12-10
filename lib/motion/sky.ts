export const SKY_STATES = ["morning", "golden-hour", "dusk", "night"] as const;
export type SkyState = (typeof SKY_STATES)[number];

/** Local wall-clock hours. The caller supplies the visitor's hour. */
export function skyAtHour(hour: number): SkyState {
  if (hour >= 6 && hour < 15) return "morning";
  if (hour >= 15 && hour < 18) return "golden-hour";
  if (hour >= 18 && hour < 20) return "dusk";
  return "night";
}

export function resolveSky(hour: number, override: string | null, development: boolean) {
  return development && SKY_STATES.some((name) => name === override)
    ? (override as SkyState)
    : skyAtHour(hour);
}

export function skyTravel(top: number, height: number) {
  return -Math.min(1, Math.max(0, -top / Math.max(1, height))) * 12;
}
