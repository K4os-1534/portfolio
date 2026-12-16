"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { adminRequest } from "./api";

export function HideSamples({ published }: { published: number }) {
  const router = useRouter();
  const [refreshing, refresh] = useTransition();
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  async function hide() {
    setPending(true);
    setStatus("");
    setError("");
    try {
      const { count } = await adminRequest<{ count: number }>("hide-samples");
      setStatus(
        count === 1
          ? "1 sample hidden."
          : count
            ? `${count} samples hidden.`
            : "No published samples to hide.",
      );
      refresh(() => router.refresh());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not hide samples.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <Button
        disabled={!published}
        loading={pending || refreshing}
        variant="secondary"
        onClick={hide}
      >
        Hide all samples
      </Button>
      {status && (
        <p role="status" className="text-sm">
          {status}
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
