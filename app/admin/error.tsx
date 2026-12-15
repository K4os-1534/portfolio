"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";

export default function AdminError({ retry }: { retry: () => void }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="container-page flex flex-col items-start gap-6 py-12"
    >
      <h1 className="font-serif text-3xl">Administration is unavailable</h1>
      <EmptyState
        title="The admin screen could not load"
        description="Try loading the screen again."
      >
        <Button onClick={retry} variant="secondary">
          Try again
        </Button>
      </EmptyState>
    </main>
  );
}
