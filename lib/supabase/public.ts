import { cacheLife, cacheTag } from "next/cache";
import { createPortfolioClient } from "./client";
import { sampleData, profile, channels, cpts, type Dossier } from "@/lib/content/sample-data";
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
  data: Dossier;
  profile: typeof profile;
  credentials: Credential[];
  links: { label: string; url: string; kind: string }[];
  sample: boolean;
}

export function sampleMode() {
  return process.env.PORTFOLIO_SAMPLE_DATA === "1";
}

async function loadPortfolio(): Promise<Portfolio> {
  if (sampleMode()) {
    return {
      data: sampleData,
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
  const [
    profiles,
    skills,
    certifications,
    ctf_events,
    tools,
    campaigns,
    posts,
    timeline_events,
    links,
    toolLinks,
    postLinks,
  ] = await Promise.all([
    pages(db.from("profile").select("*").order("id")),
    pages(db.from("skills").select("*").order("sort_order").order("id")),
    pages(db.from("certifications").select("*").order("sort_order").order("id")),
    pages(db.from("ctf_events").select("*").order("year", { ascending: false }).order("id")),
    pages(db.from("tools").select("*").order("slug")),
    pages(db.from("campaigns").select("*").order("slug")),
    pages(db.from("posts").select("*").order("published_at", { ascending: false }).order("id")),
    pages(db.from("timeline_events").select("*").order("sort_order").order("id")),
    pages(db.from("links").select("label,url,kind,is_sample").not("url", "is", null).order("id")),
    pages(db.from("campaign_tools").select("*").order("campaign_id").order("tool_id")),
    pages(db.from("campaign_posts").select("*").order("campaign_id").order("post_id")),
  ]);
  const toolsById = new Map(tools.map((row) => [row.id, row]));
  const postsById = new Map(posts.map((row) => [row.id, row]));
  const data: Dossier = {
    skills: skills.map((row) => ({
      ...row,
      name: unlabel(row.name, row.is_sample),
      confidence: row.confidence as Dossier["skills"][number]["confidence"],
    })),
    certifications: certifications.map((row) => ({
      ...row,
      name: unlabel(row.name, row.is_sample),
    })),
    ctf_events,
    tools: tools.map((row) => ({ ...row, name: unlabel(row.name, row.is_sample) })),
    posts: posts.flatMap((row) =>
      row.published_at
        ? [
            {
              ...row,
              status: "published" as const,
              title: unlabel(row.title, row.is_sample),
              published_at: row.published_at.slice(0, 10),
            },
          ]
        : [],
    ),
    timeline_events: timeline_events.map((row) => ({
      ...row,
      title: unlabel(row.title, row.is_sample),
      last_seen: row.last_seen ?? "",
    })),
    campaigns: campaigns.map((row) => {
      const tool_records = toolLinks
        .filter((link) => link.campaign_id === row.id)
        .flatMap((link) => {
          const tool = toolsById.get(link.tool_id);
          return tool ? [{ slug: tool.slug, name: unlabel(tool.name, tool.is_sample) }] : [];
        });
      const related_posts = postLinks
        .filter((link) => link.campaign_id === row.id)
        .flatMap((link) => {
          const post = postsById.get(link.post_id);
          return post ? [{ slug: post.slug, title: unlabel(post.title, post.is_sample) }] : [];
        });
      return {
        ...row,
        title: unlabel(row.title, row.is_sample),
        tool_records,
        related_posts,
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
  };
}

export async function getPortfolio() {
  "use cache";
  cacheLife({ stale: 30, revalidate: 60, expire: 300 });
  cacheTag(PUBLIC_CONTENT_TAG);
  return loadPortfolio();
}
