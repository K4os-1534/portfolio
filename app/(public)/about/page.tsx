import { Avatar } from "@/components/brand/avatar";
import { ContactPanel } from "@/components/layout/contact";
import { channels, profile } from "@/lib/content/sample-data";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "About", alternates: { canonical: "/about" } };

export default function AboutPage() {
  return (
    <section className="mx-auto grid max-w-224 items-start gap-8 md:grid-cols-2">
      <div className="flex flex-col items-start gap-4">
        <h1 className="font-serif text-4xl">About K4os</h1>
        <p className="text-lg">{profile.tagline}.</p>
        <p>I’m looking for a team that values careful testing and clear reporting.</p>
        <ButtonLink href={channels.github} variant="secondary">
          GitHub
        </ButtonLink>
        <h2 id="contact" className="scroll-mt-24 font-serif text-2xl">
          Collaborate
        </h2>
        <p>Say hello if you’re looking for a CTF teammate or want to contribute to a tool.</p>
        <ContactPanel />
      </div>
      <div className="grid min-h-64 place-items-center rounded-lg border border-line bg-avatar-stage">
        <Avatar className="size-56" label="K4os, a white cat with red pupils" />
      </div>
    </section>
  );
}
