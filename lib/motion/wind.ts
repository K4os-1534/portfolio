const MIN_GUST_INTERVAL = 8_000;
const MAX_GUST_INTERVAL = 20_000;
const GUST_LENGTH = 3_400;

export function createWind(random = Math.random) {
  const interval = () => MIN_GUST_INTERVAL + random() * (MAX_GUST_INTERVAL - MIN_GUST_INTERVAL);
  let gustAt = interval();
  let strength = 0.65 + 0.35 * random();

  return (elapsed: number) => {
    while (elapsed >= gustAt + GUST_LENGTH) {
      gustAt += interval();
      strength = 0.65 + 0.35 * random();
    }
    const progress = (elapsed - gustAt) / GUST_LENGTH;
    return progress > 0 ? strength * Math.sin(Math.PI * progress) ** 2 : 0;
  };
}
