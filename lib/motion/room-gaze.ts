// Use the room's visible clock. Background tabs and off-screen rooms don't
// accumulate delayed reactions, and the avatar's original SVG stays intact.
export function roomGaze(room: HTMLElement) {
  const face = room.querySelector<SVGSVGElement>("[data-room-subject] [data-avatar-pose]")!;
  const petals = room.querySelectorAll<HTMLElement>("[data-from-window]");
  let nextBlink = 4000 + Math.random() * 4000;
  let nextGlance = 7500 + Math.random() * 6000;
  let returnAt = 0;
  let blinkEnd = 0;
  let elapsed = 0;
  let pointerUntil = 0;

  function blink(double = false) {
    if (blinkEnd) return;
    face.dataset.blink = double ? "twice" : "once";
    blinkEnd = elapsed + (double ? 540 : 260);
    nextBlink = elapsed + 4100 + Math.random() * 4900;
  }

  function look(x: number, y: number) {
    // SVG user units, about two screen pixels at the largest avatar size.
    const distance = Math.max(100, Math.hypot(x, y));
    face.style.setProperty("--look-x", ((x * 18) / distance).toFixed(1) + "px");
    face.style.setProperty("--look-y", ((y * 13) / distance).toFixed(1) + "px");
  }

  function center() {
    pointerUntil = 0;
    returnAt = 0;
    face.style.removeProperty("--look-x");
    face.style.removeProperty("--look-y");
  }

  function point(clientX: number, clientY: number) {
    pointerUntil = elapsed + 3000;
    returnAt = 0;
    const rect = face.getBoundingClientRect();
    look(clientX - rect.left - rect.width / 2, clientY - rect.top - rect.height / 2);
  }

  function tick(time: number, low: boolean) {
    elapsed = time;
    if (blinkEnd && time >= blinkEnd) {
      delete face.dataset.blink;
      blinkEnd = 0;
    }
    if (time >= nextBlink) blink(Math.random() < 0.18);
    if (returnAt && time >= returnAt) center();
    if (time < nextGlance || low || time < pointerUntil || blinkEnd) return;
    nextGlance = time + 2200;
    const rect = face.getBoundingClientRect();
    for (const petal of petals) {
      const box = petal.getBoundingClientRect();
      if (!box.width || box.top < rect.top - 65 || box.top > rect.bottom + 65) continue;
      look(box.left - rect.left - rect.width / 2, box.top - rect.top - rect.height / 2);
      returnAt = time + 880;
      nextGlance = time + 10500 + Math.random() * 5000;
      break;
    }
  }

  function light(event: TransitionEvent) {
    if (
      event.propertyName === "opacity" &&
      event.target instanceof Element &&
      event.target.hasAttribute("data-lamp-bulb") &&
      room.querySelector('[data-lamp-switch][aria-pressed="true"]') &&
      room.closest('[data-motion-running="true"]')
    )
      blink();
  }
  room.addEventListener("transitionstart", light);
  return {
    tick,
    point,
    center,
    dispose() {
      room.removeEventListener("transitionstart", light);
      center();
      delete face.dataset.blink;
    },
  };
}
