// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { smoothWheel } from "@/lib/motion/smooth-wheel";

function wheel(options: WheelEventInit, target: Element = document.body) {
  const event = new WheelEvent("wheel", { bubbles: true, cancelable: true, ...options });
  target.dispatchEvent(event);
  return event.defaultPrevented;
}

beforeEach(() => {
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(3000);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  return smoothWheel();
});

afterEach(() => {
  vi.restoreAllMocks();
});

it("eases successive wheel ticks without dropping distance", () => {
  expect(wheel({ deltaY: 120 })).toBe(true);
  expect(wheel({ deltaY: 120 })).toBe(true);
  expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 240, behavior: "smooth" });
});

it("leaves fine movement, zoom, horizontal gestures and nested scrolling alone", () => {
  const textarea = document.body.appendChild(document.createElement("textarea"));
  expect(wheel({ deltaY: 120 }, textarea)).toBe(false);
  textarea.remove();
  expect(wheel({ deltaY: 3.5 })).toBe(false);
  expect(wheel({ deltaY: 120, ctrlKey: true })).toBe(false);
  expect(wheel({ deltaY: 120, deltaX: 6 })).toBe(false);
  expect(window.scrollTo).not.toHaveBeenCalled();
});
