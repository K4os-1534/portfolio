/** CSS smooth scrolling covers links, but doesn't ease discrete mouse-wheel steps. */
export function smoothWheel() {
  let destination = 0;
  let lastStep = -Infinity;

  function onWheel(event: WheelEvent) {
    const { deltaY, target } = event;
    // Only handle conventional wheel ticks. Keep continuous input, zoom,
    // horizontal movement and nested scroll areas under browser control.
    if (
      !event.cancelable ||
      event.defaultPrevented ||
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.altKey ||
      event.deltaX ||
      event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL ||
      !deltaY ||
      (deltaY % 100 !== 0 && deltaY % 120 !== 0) ||
      !(target instanceof Element) ||
      target.closest("dialog, textarea, select, input, pre, .overflow-auto, .overflow-y-auto") ||
      document.querySelector("dialog[open]")
    )
      return;

    const limit = document.documentElement.scrollHeight - window.innerHeight;
    if (limit <= 0) return;
    const position = window.scrollY;
    // Accumulate rapid ticks, but reverse immediately when direction changes.
    if (event.timeStamp - lastStep > 200 || (destination - position) * deltaY <= 0) {
      destination = position;
    }
    destination = Math.max(0, Math.min(limit, destination + deltaY));
    lastStep = event.timeStamp;
    event.preventDefault();
    window.scrollTo({ top: destination, behavior: "smooth" });
  }

  window.addEventListener("wheel", onWheel, { passive: false });
  return () => window.removeEventListener("wheel", onWheel);
}
