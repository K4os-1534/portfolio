// Anchor the vapour at the rim. Successive heights sample an earlier phase,
// so the bends travel up the wisp and unfurl as the vapour disperses.
export function steamPath(time: number, gust: number, strand: number) {
  const base = strand ? 51 : 40;
  const phase = time / (strand ? 560 : 665) + strand * 2.4;
  let path = `M${base} 51`;
  let x = base;
  for (let i = 1; i <= 10; i++) {
    const height = i / 10;
    const wave = Math.sin(phase - height * 7.8) + 0.32 * Math.sin(phase * 0.63 - height * 12);
    const next = base + (wave * 7 + gust * 13) * height;
    path += `Q${x.toFixed(2)} ${51 - i * 4} ${((x + next) / 2).toFixed(2)} ${49 - i * 4}`;
    x = next;
  }
  return path;
}

export function roomAir(room: HTMLElement) {
  const branch = room.querySelector<SVGGElement>('[data-room-prop="sakura"]')!;
  const wisps = Array.from(room.querySelectorAll<SVGPathElement>("[data-room-steam] path"));
  const originals = wisps.map((path) => path.getAttribute("d")!);
  let start = 0;
  let duration = 0;
  let from = 0;
  let to = 0;
  let last = -Infinity;

  return {
    tick(time: number, gust: number, low: boolean) {
      if (time - last < (low ? 80 : 40)) return;
      last = time;
      if (time >= start + duration) {
        start = time;
        duration = 1350 + Math.random() * 1850;
        from = to;
        to = (from > 0 ? -1 : 1) * (0.16 + Math.random() * 0.65);
      }
      const t = (time - start) / duration;
      const angle = from + (to - from) * t * t * (3 - 2 * t);
      branch.style.rotate = (angle - gust * 1.65).toFixed(3) + "deg";
      wisps.forEach((path, i) => path.setAttribute("d", steamPath(time, gust, i)));
    },
    dispose() {
      branch.style.removeProperty("rotate");
      wisps.forEach((path, i) => path.setAttribute("d", originals[i]!));
    },
  };
}
