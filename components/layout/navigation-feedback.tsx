"use client";

import { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";
import { PageLoading } from "@/components/ui/feedback";

export function NavigationFeedback({ label }: { label: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  const slot = document.getElementById("public-navigation-feedback");
  return slot ? createPortal(<PageLoading label={`Loading ${label}…`} />, slot) : null;
}
