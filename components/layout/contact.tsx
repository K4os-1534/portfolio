import { Dialog } from "@/components/ui/dialog";
import { ButtonLink } from "@/components/ui/button";
import { channels } from "@/lib/content/sample-data";

export function ContactPanel() {
  return (
    <Dialog title="Contact K4os" triggerLabel="Contact" triggerVariant="primary">
      <p className="mb-4">Get in touch about red team roles, CTFs, or contributing to a tool.</p>
      <ButtonLink href={channels.github} variant="secondary">
        GitHub profile
      </ButtonLink>
    </Dialog>
  );
}
