import { channels } from "@/lib/content/sample-data";
import { ButtonLink } from "@/components/ui/button";

export const metadata = { title: "Writeups", alternates: { canonical: "/writeups" } };

export default function WriteupsPage() {
  return (
    <section className="flex flex-col items-start gap-5">
      <h1 className="font-serif text-4xl">Writeups</h1>
      <ButtonLink href={channels.blog} variant="secondary">
        Visit the blog
      </ButtonLink>
    </section>
  );
}
