import { Avatar } from "@/components/brand/avatar";
import { ContactPanel } from "@/components/layout/contact";
import { HandleLinks } from "@/components/layout/handle-links";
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
    <section className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
      <div className="grid min-h-48 place-items-center bg-radial-[ellipse_closest-side] from-avatar-stage to-transparent md:order-2 md:min-h-80">
        <Avatar
          className="size-48 md:size-64"
          label="K4os, a white cat with red pupils"
          pose="curious"
        />
      </div>
      <div className="flex max-w-[54ch] flex-col items-start gap-4">
        <h1 className="font-serif text-4xl">About K4os</h1>
        <p className="text-lg">{summary}</p>
        <HandleLinks handles={publicHandles(portfolio.links.filter((row) => !row.is_sample))} />
        <section data-scroll-reveal className="flex max-w-[54ch] flex-col items-start gap-4">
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
