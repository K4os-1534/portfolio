export const PARTICLE_LIMIT = 17;
export const NARROW_PARTICLE_LIMIT = 8;
const WINDOW = 48;
const SLOW_FRAME_MS = 25;

export function particleCounts(compact: boolean, dark: boolean, degraded: boolean) {
  const count = dark
    ? compact
      ? { petals: 4, fireflies: 2, rain: 2 }
      : { petals: 8, fireflies: 5, rain: 4 }
    : { petals: compact ? 5 : 11, fireflies: 0, rain: 0 };
  return degraded
    ? {
        petals: Math.ceil(count.petals / 2),
        fireflies: Math.floor(count.fireflies / 2),
        rain: Math.floor(count.rain / 2),
      }
    : count;
}

export function frameBudget() {
  let frames = 0,
    slow = 0,
    elapsed = 0;
  return (delta: number) => {
    frames++;
    elapsed += delta;
    if (delta > SLOW_FRAME_MS) slow++;
    if (frames < WINDOW) return null;
    const report = { meanMs: elapsed / frames, slow, frames, degrade: slow / frames >= 0.14 };
    frames = 0;
    slow = 0;
    elapsed = 0;
    return report;
  };
}
