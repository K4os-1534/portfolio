"use client";

import { useState } from "react";
import { Button } from "./button";

export function CopyUsage({ text }: { text: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied.");
    } catch {
      setStatus("Copy is unavailable. Select the example to copy it manually.");
    }
  }
  return (
    <div className="w-full">
      <pre className="overflow-auto rounded-sm bg-surface p-4 font-mono text-sm wrap-anywhere whitespace-pre-wrap">
        <code>{text}</code>
      </pre>
      <div data-needs-js className="mt-2 flex flex-wrap items-center gap-3">
        <Button size="sm" variant="secondary" onClick={copy}>
          Copy usage
        </Button>
        <span role="status" className="text-sm">
          {status}
        </span>
      </div>
    </div>
  );
}
