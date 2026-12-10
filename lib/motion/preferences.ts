export function motionAllowed() {
  return document.documentElement.dataset.motion === "on" && document.visibilityState === "visible";
}

/** Reconcile browser visibility with the persisted preference that is set before paint. */
export function observeMotion(change: () => void) {
  const preferences = new MutationObserver(change);
  preferences.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion", "data-theme"],
  });
  document.addEventListener("visibilitychange", change);
  change();
  return () => {
    preferences.disconnect();
    document.removeEventListener("visibilitychange", change);
  };
}
