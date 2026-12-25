"use client";

import { preload } from "react-dom";

// The wall and cover grain sit in CSS. Request the texture with the HTML
// on illustrated routes. React combines repeated hints across cards.
export function TextureHint() {
  preload("/brand/plaster.png", { as: "image", fetchPriority: "high" });
  return null;
}
