"use client";

import { Trail } from "./countryside";

// Keep the forest paths out of the root layout's shared not-found payload.
export function LostTrail() {
  return (
    <div className="w-full max-w-128 overflow-hidden rounded-lg">
      <Trail />
    </div>
  );
}
