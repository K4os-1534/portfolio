"use client";
import { DossierError } from "@/components/sections/dossier-error";
export default function ErrorPage({
  unstable_retry,
  reset,
}: {
  unstable_retry?: () => void;
  reset: () => void;
}) {
  return <DossierError retry={unstable_retry ?? reset} />;
}
