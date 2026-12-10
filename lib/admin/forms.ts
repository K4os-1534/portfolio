import { z } from "zod";
import { routeSlug, storagePath } from "@/lib/site/request";

const text = (max: number) => z.string().trim().min(1).max(max);
const title = text(160),
  paragraph = text(12000),
  markdown = z.string().max(90000);
const https = z
  .url({ protocol: /^https$/ })
  .max(2048)
  .refine((value) => {
    const url = new URL(value);
    return !url.username && !url.password;
  }, "Use an HTTPS address without credentials.");
const optionalText = text(160).nullable();
const asset = z
  .string()
  .max(512)
  .refine((path) => storagePath.safeParse(path.split("/")).success, "Invalid Storage path.")
  .nullable();
const list = (item: z.ZodString | typeof https) => z.array(item).max(32);
const is_public = z.boolean(),
  is_sample = z.boolean();
const sort_order = z.number().int().min(0).max(1000000);
const publicFields = { is_public, is_sample };
const year = z.number().int().min(1970).max(9999);
const day = z.iso.date();
const dateTime = z.iso.datetime({ offset: true }).nullable();

export const forms = {
  profile: z
    .object({
      tagline: title,
      summary: paragraph,
      motivation: paragraph,
      origin: title,
      avatar_path: asset,
      ...publicFields,
    })
    .strict(),
  skills: z
    .object({
      name: title,
      tactic: title,
      confidence: z.number().int().min(1).max(5),
      evidence_note: paragraph,
      sort_order,
      ...publicFields,
    })
    .strict(),
  certifications: z
    .object({
      name: title,
      issuer: title,
      kind: z.enum(["professional", "ctf"]),
      issued_on: day.nullable(),
      verify_url: https.nullable(),
      image_path: asset,
      image_alt: text(240).nullable(),
      event: optionalText,
      platform: optionalText,
      rank: z.number().int().min(1).nullable(),
      event_year: year.nullable(),
      sort_order,
      ...publicFields,
    })
    .strict()
    .refine((row) => !row.image_path || row.image_alt, {
      path: ["image_alt"],
      message: "Describe the certificate image.",
    }),
  ctf_events: z
    .object({
      name: title,
      year,
      team: optionalText,
      rank: z.number().int().min(1).nullable(),
      platform: optionalText,
      certificate_image_path: asset,
      writeup_post_id: z.guid().nullable(),
      ...publicFields,
    })
    .strict(),
  tools: z
    .object({
      slug: routeSlug,
      name: title,
      purpose: paragraph,
      language: title,
      status: title,
      features: list(title),
      repo_url: https.nullable(),
      demo_media_path: asset,
      long_description_md: markdown,
      usage_example: markdown.nullable(),
      requirements: list(title),
      changelog: list(title),
      ...publicFields,
    })
    .strict(),
  campaigns: z
    .object({
      slug: routeSlug,
      title,
      objective: paragraph,
      approach: paragraph,
      outcome: paragraph,
      impact: z.enum(["low", "medium", "high"]),
      links: list(https),
      lessons: paragraph.nullable(),
      ...publicFields,
    })
    .strict(),
  posts: z
    .object({
      slug: routeSlug,
      title,
      excerpt: text(1000),
      content_md: markdown,
      tags: list(title),
      cover_path: asset,
      status: z.enum(["draft", "published", "scheduled"]),
      published_at: dateTime,
      source_date: day.nullable().optional(),
      pinned: z.boolean().optional(),
      reading_time: z.number().int().min(1).max(10000),
      legacy_url: z
        .string()
        .max(2048)
        .regex(/^\/(?!\/)[^\\\s]+$/)
        .nullable(),
      ...publicFields,
    })
    .strict()
    .refine((row) => row.status !== "scheduled" || row.published_at, {
      path: ["published_at"],
      message: "Choose a publication time.",
    }),
  timeline_events: z
    .object({
      semester: z.number().int().min(1),
      title,
      description: paragraph,
      first_seen: day,
      last_seen: day.nullable(),
      sort_order,
      ...publicFields,
    })
    .strict()
    .refine((row) => !row.last_seen || row.last_seen >= row.first_seen, {
      path: ["last_seen"],
      message: "The end date must follow the start date.",
    }),
  links: z
    .object({
      label: title,
      kind: z.enum([
        "github",
        "linkedin",
        "htb",
        "thm",
        "discord",
        "blog",
        "rss",
        "email",
        "other",
      ]),
      url: https.nullable(),
      email_fragments: list(text(256)).nullable(),
      ...publicFields,
    })
    .strict()
    .refine(
      (row) =>
        row.kind === "email"
          ? row.url === null &&
            row.email_fragments !== null &&
            row.email_fragments.length >= 2 &&
            row.email_fragments.length <= 8 &&
            !row.email_fragments.join("").includes("@")
          : Boolean(row.url) && row.email_fragments === null,
      { path: ["url"], message: "Supply a URL for a public link or fragments for email." },
    ),
};

export type Entity = keyof typeof forms;
export const entities = Object.keys(forms) as Entity[];
export function entityOf(value: string): Entity | undefined {
  return entities.find((entity) => entity === value);
}
export const entityLabels: Record<Entity, string> = {
  profile: "Profile",
  skills: "Skills",
  certifications: "Certificates",
  ctf_events: "CTF events",
  tools: "Tools",
  campaigns: "Campaigns",
  posts: "Posts",
  timeline_events: "Timeline",
  links: "Links",
};

export type EditorValue = string | number | boolean | string[] | null;
export type EditorFields = Record<string, EditorValue>;
export type AdminRecord = EditorFields & { id: string; updated_at: string };

export const longFields = new Set([
  "summary",
  "motivation",
  "evidence_note",
  "description",
  "purpose",
  "objective",
  "approach",
  "outcome",
  "lessons",
  "excerpt",
  "content_md",
  "long_description_md",
  "usage_example",
]);
export const numberFields = new Set([
  "sort_order",
  "confidence",
  "year",
  "event_year",
  "rank",
  "semester",
  "reading_time",
]);
export const dateFields = new Set(["issued_on", "first_seen", "last_seen", "source_date"]);
export const listFields = new Set([
  "features",
  "requirements",
  "changelog",
  "links",
  "tags",
  "email_fragments",
]);
export const assetFields = new Set([
  "avatar_path",
  "image_path",
  "certificate_image_path",
  "demo_media_path",
  "cover_path",
]);
export const booleanFields = new Set(["is_public", "is_sample", "pinned"]);
export const selectFields: Record<string, readonly string[]> = {
  status: ["draft", "published", "scheduled"],
  impact: ["low", "medium", "high"],
};
export function defaultsFor(entity: Entity): EditorFields {
  const defaults: EditorFields = {
    confidence: 3,
    sort_order: 0,
    reading_time: 1,
    semester: 1,
    impact: "medium",
    status: entity === "posts" ? "draft" : "Prototype",
    kind: entity === "certifications" ? "ctf" : "other",
  };
  return Object.fromEntries(
    Object.keys(forms[entity].shape).map((name) => [
      name,
      defaults[name] ??
        (booleanFields.has(name)
          ? false
          : listFields.has(name) && name !== "email_fragments"
            ? []
            : null),
    ]),
  );
}
