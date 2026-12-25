import { sampleWriteups, type WriteupCard } from "@/lib/content/sample-writeups";
import { contactEmail, HANDLE_KINDS, publicHandles } from "@/lib/site/contact";
import { allowedWriteupUrl } from "@/lib/site/writeups";
import { cacheLife, cacheTag } from "next/cache";
import { createPortfolioClient } from "./client";
import {
  sampleData,
  profile,
  channels,
  cpts,
  type PortfolioContent,
} from "@/lib/content/sample-data";
import type { Tables } from "@/supabase/types/database";
import type { Credential } from "@/lib/site/credentials";

export const PUBLIC_CONTENT_TAG = "public-portfolio";
export const emptyProfile: typeof profile = {
  tagline: "Red team portfolio",
  summary: "Public portfolio records will appear here.",
  motivation: "",
  origin: "",
  avatar_path: null,
  last_updated: "",
};

export function publicMedia(path: string | null | undefined) {
  return path ? "/media/" + path.split("/").map(encodeURIComponent).join("/") : null;
}
export function unlabel(text: string, sample: boolean | undefined) {
  return sample ? text.replace(/^SAMPLE · /, "") : text;
}
function catalogCredential(c: Tables<"certifications">): Credential {
  return {
    id: c.id,
    name: unlabel(c.name, c.is_sample),
    issuer: c.issuer,
    kind: c.kind,
    year: c.event_year ?? (c.issued_on ? Number(c.issued_on.slice(0, 4)) : null),
    platform: c.platform,
    event: c.event,
    rank: c.rank,
    image: publicMedia(c.image_path),
    alt: c.image_alt,
    verify: c.verify_url,
    sample: c.is_sample,
  };
}

interface Paginated<T> {
  range(
    from: number,
    to: number,
  ): PromiseLike<{ data: T[] | null; error: { message: string } | null }>;
}
async function pages<T>(query: Paginated<T>): Promise<T[]> {
  const size = 500;
  const rows: T[] = [];
  for (let offset = 0; ; offset += size) {
    const { data, error } = await query.range(offset, offset + size - 1);
    if (error || !data) throw new Error("Public portfolio data could not be loaded.");
    rows.push(...data);
    if (data.length < size) return rows;
  }
}

export interface Portfolio {
  data: Pick<PortfolioContent, "tools" | "campaigns">;
  profile: typeof profile;
  credentials: Credential[];
  links: { label: string; url: string; kind: string; is_sample?: boolean }[];
  writeups: WriteupCard[];
  sample: boolean;
}

export function sampleMode() {
  return process.env.PORTFOLIO_SAMPLE_DATA === "1";
}

export async function getPublicContact() {
  if (sampleMode()) return { handles: publicHandles([]), fragments: null };
  const rows = await pages(
    createPortfolioClient()
      .from("links")
      .select("kind,url,email_fragments")
      .in("kind", ["email", ...HANDLE_KINDS])
      .eq("is_sample", false)
      .order("id"),
  );
  const fragments =
    rows.find((row) => row.kind === "email" && contactEmail(row.email_fragments))
      ?.email_fragments ?? null;
  return { handles: publicHandles(rows), fragments };
}

export async function getTagline() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(PUBLIC_CONTENT_TAG);
  if (sampleMode()) return unlabel(profile.tagline, true);
  const { data, error } = await createPortfolioClient()
    .from("profile")
    .select("tagline,is_sample")
    .order("id")
    .limit(1)
    .maybeSingle();
  if (error) throw new Error("Public profile could not be loaded.");
  return data ? unlabel(data.tagline, data.is_sample) : emptyProfile.tagline;
}

async function loadPortfolio(): Promise<Portfolio> {
  if (sampleMode()) {
    return {
      data: sampleData,
      writeups: visibleWriteups(sampleWriteups),
      profile,
      links: [{ label: "GitHub", url: channels.github, kind: "github" }],
      sample: true,
      credentials: [...sampleData.certifications, cpts].map((c, i) => ({
        id: "sample-" + i,
        name: c.name,
        issuer: c.issuer,
        kind: c.kind,
        year: c.kind === "ctf" ? 2026 : null,
        platform: null,
        event: c.kind === "ctf" ? c.name : null,
        rank: null,
        image: publicMedia(c.image_path),
        alt: null,
        verify: c.verify_url,
        sample: true,
      })),
    };
  }
  const db = createPortfolioClient();
  const [profiles, certifications, tools, campaigns, cards, links, toolLinks, cardLinks] =
    await Promise.all([
      pages(db.from("profile").select("*").order("id")),
      pages(db.from("certifications").select("*").order("sort_order").order("id")),
      pages(db.from("tools").select("*").order("slug")),
      pages(db.from("campaigns").select("*").order("slug")),
      pages(db.from("blog_cards").select("*").order("sort_order").order("id")),
      pages(db.from("links").select("label,url,kind,is_sample").not("url", "is", null).order("id")),
      pages(db.from("campaign_tools").select("*").order("campaign_id").order("tool_id")),
      pages(db.from("campaign_blog_cards").select("*").order("campaign_id").order("blog_card_id")),
    ]);
  const toolsById = new Map(tools.map((row) => [row.id, row]));
  const writeups = visibleWriteups(cards);
  const cardsById = new Map(writeups.map((row) => [row.id, row]));
  const data: Portfolio["data"] = {
    tools: tools.map((row) => ({ ...row, name: unlabel(row.name, row.is_sample) })),
    campaigns: campaigns.map((row) => {
      const tool_records = toolLinks
        .filter((link) => link.campaign_id === row.id)
        .flatMap((link) => {
          const tool = toolsById.get(link.tool_id);
          return tool ? [{ slug: tool.slug, name: unlabel(tool.name, tool.is_sample) }] : [];
        });
      const related_writeups = cardLinks
        .filter((link) => link.campaign_id === row.id)
        .flatMap((link) => {
          const card = cardsById.get(link.blog_card_id);
          return card ? [{ id: card.id, title: card.title, url: card.url }] : [];
        });
      return {
        ...row,
        title: unlabel(row.title, row.is_sample),
        tool_records,
        related_writeups,
        tools: tool_records.map((tool) => tool.name),
      };
    }),
  };
  const info = profiles[0];
  return {
    profile: info ?? emptyProfile,
    sample: info?.is_sample ?? false,
    credentials: certifications.map(catalogCredential),
    links: links.flatMap((link) =>
      link.url ? [{ ...link, label: unlabel(link.label, link.is_sample), url: link.url }] : [],
    ),
    data,
    writeups,
  };
}

export async function getPortfolio() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(PUBLIC_CONTENT_TAG);
  return loadPortfolio();
}

function visibleWriteups(cards: WriteupCard[]): WriteupCard[] {
  return cards.flatMap((card) => {
    const url = card.published && allowedWriteupUrl(card.url);
    return url ? [{ ...card, url }] : [];
  });
}
