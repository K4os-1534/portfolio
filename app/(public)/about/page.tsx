import { Avatar } from "@/components/brand/avatar";
import { ContactPanel } from "@/components/layout/contact";
import { HandleLinks } from "@/components/layout/handle-links";
import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { publicHandles } from "@/lib/site/contact";
import { getPortfolio } from "@/lib/supabase/public";

export const instant = false;
export const metadata = {
  title: "About",
  description: "Meet K4os, a cybersecurity student in Pakistan interested in red teaming.",
  alternates: { canonical: "/about" },
};

const bio =
  "I’m a cybersecurity student in Pakistan, drawn to red team work and the craft of writing down what happened. I build small tools that make it easier to check my work and share evidence. I’m looking for a team where I can keep learning, test carefully, and make what I find useful.";

export default async function AboutPage() {
  const portfolio = await getPortfolio();
  const summary =
    portfolio.sample || portfolio.profile.last_updated === "" ? bio : portfolio.profile.summary;
  return (
    <section className="mx-auto grid max-w-224 items-start gap-8 md:grid-cols-2">
      <div className="grid min-h-72 place-items-center rounded-lg border border-line bg-avatar-stage md:order-2">
        <Avatar className="size-64" label="K4os, a white cat with red pupils" pose="curious" />
      </div>
      <div className="flex flex-col items-start gap-4">
        <h1 className="font-serif text-4xl">About K4os</h1>
        <div className="flex flex-wrap gap-2">
          <Chip tone="clay">
            <Icon name="work" className="size-4" />
            Red team
          </Chip>
          <Chip>
            <Icon name="home" className="size-4" />
            Pakistan
          </Chip>
          <Chip tone="ember">
            <Icon name="mail" className="size-4" />
            Open to collaborate
          </Chip>
        </div>
        <p className="text-lg">{summary}</p>
        <HandleLinks handles={publicHandles(portfolio.links.filter((row) => !row.is_sample))} />
        <section data-scroll-reveal className="flex flex-col items-start gap-4">
          <h2 id="collaborate" className="scroll-mt-24 font-serif text-2xl">
            Collaborate
          </h2>
          <p>Looking for a CTF teammate or want to help with a tool? Send me a note.</p>
          <ContactPanel />
        </section>
      </div>
    </section>
  );
}
