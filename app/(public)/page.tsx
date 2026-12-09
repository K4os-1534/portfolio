import type { Metadata } from "next";

import { Button } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { Chip } from "@/components/ui/chip";
import { SectionHeader } from "@/components/ui/section-header";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * Temporary page for Phase 1. It exercises the shell and the primitives so
 * they can be verified in a browser; the thirteen report sections replace it
 * in Phase 2.
 */
export default function HomePage() {
  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col gap-4">
        <p className="mono-label text-clay-ink">Threat actor profile · TLP:CLEAR</p>
        <h1 className="font-serif text-display font-medium text-ink">K4os: Red Team Operator</h1>
        <p className="max-w-[60ch] text-lg text-ink-muted">
          Foundation scaffold. The thirteen sections of the report arrive in Phase 2.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
      </section>

      <section>
        <SectionHeader
          index={1}
          label="Executive Summary"
          summary="Who this is and why it matters, in plain words."
        />
        <Card>
          <Card.Header>
            <CardTitle>A card</CardTitle>
          </Card.Header>
          <Card.Body>
            <p>Card body.</p>
          </Card.Body>
        </Card>
        <div className="mt-4 flex flex-wrap gap-2">
          <Chip>neutral</Chip>
          <Chip tone="sage">sage</Chip>
          <Chip tone="clay">clay</Chip>
        </div>
      </section>
    </div>
  );
}
