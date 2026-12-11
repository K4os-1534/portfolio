"use client";
import { PortfolioError } from "@/components/sections/portfolio-error";
export default function ErrorPage({
  unstable_retry,
  reset,
}: {
  unstable_retry?: () => void;
  reset: () => void;
}) {
  return <PortfolioError retry={unstable_retry ?? reset} />;
}
