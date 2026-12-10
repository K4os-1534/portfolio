// Phase 2 fixtures. Sample findings and dates are editorial examples.
export const profile: {
  tagline: string;
  summary: string;
  motivation: string;
  origin: string;
  avatar_path: string | null;
  last_updated: string;
} = {
  tagline: "Red team student in Pakistan",
  summary:
    "K4os is a fifth-semester cybersecurity student in Pakistan with the HTB CPTS certification, seeking a red team internship or junior role.",
  motivation:
    "K4os is looking for a team where careful testing and clear reporting carry equal weight.",
  origin: "Pakistan",
  avatar_path: null,
  last_updated: "2026-12-09",
};

export const channels = {
  github: "https://github.com/K4os-1534",
  blog: "https://k4os-1534.github.io/",
  feed: "https://k4os-1534.github.io/feed.xml",
  verifier: "https://www.hackthebox.com/certificates",
  credential: null as string | null,
};

interface Skill {
  is_sample?: boolean;
  name: string;
  tactic: string;
  confidence: 1 | 2 | 3 | 4 | 5;
  evidence_note: string;
  sort_order: number;
}
interface Tool {
  is_sample?: boolean;
  usage_example?: string | null;
  requirements?: string[];
  changelog?: string[];
  slug: string;
  name: string;
  purpose: string;
  language: string;
  features: string[];
  repo_url: string | null;
  demo_media_path: string | null;
  status: string;
  long_description_md: string;
}
interface Campaign {
  is_sample?: boolean;
  lessons?: string | null;
  related_posts?: { slug: string; title: string }[];
  tool_records?: { slug: string; name: string }[];
  slug: string;
  title: string;
  objective: string;
  approach: string;
  outcome: string;
  impact: "low" | "medium" | "high";
  tools: string[];
  links: string[];
}
interface Post {
  is_sample?: boolean;
  slug: string;
  title: string;
  excerpt: string;
  content_md: string;
  tags: string[];
  cover_path: string | null;
  status: "published" | "draft" | "scheduled";
  published_at: string;
  source_date?: string | null;
  pinned?: boolean | null;
  reading_time: number;
  legacy_url: string | null;
}
interface Certificate {
  is_sample?: boolean;
  name: string;
  issuer: string;
  kind: "professional" | "ctf";
  issued_on: string | null;
  verify_url: string | null;
  image_path: string | null;
  sort_order: number;
}
export const cpts: Certificate = {
  name: "Certified Penetration Testing Specialist",
  issuer: "Hack The Box",
  kind: "professional",
  issued_on: null,
  verify_url: null,
  image_path: null,
  sort_order: 0,
};

interface TimelineEvent {
  is_sample?: boolean;
  semester: number;
  title: string;
  description: string;
  first_seen: string;
  last_seen: string;
  sort_order: number;
}
interface CtfEvent {
  name: string;
  year: number;
  team: string | null;
  rank: number | null;
  platform: string | null;
  certificate_image_path: string | null;
  writeup_post_id: string | null;
}
export interface Dossier {
  skills: Skill[];
  tools: Tool[];
  campaigns: Campaign[];
  certifications: Certificate[];
  ctf_events: CtfEvent[];
  posts: Post[];
  timeline_events: TimelineEvent[];
}

export const sampleData: Dossier = {
  skills: [
    {
      name: "Asset mapping",
      tactic: "Reconnaissance",
      confidence: 3,
      evidence_note:
        "An annotated inventory pairs each observed service with the note that identified it.",
      sort_order: 1,
    },
    {
      name: "Reading event logs",
      tactic: "Execution",
      confidence: 2,
      evidence_note:
        "A lab notebook matches process start times with the activity recorded in a test session.",
      sort_order: 2,
    },
  ],
  tools: [
    {
      slug: "field-index",
      name: "Field Index",
      purpose: "Keep observations from a scoped assessment attached to their evidence.",
      language: "Python",
      features: ["Evidence tags", "Markdown export"],
      usage_example: "field-index notes.json --format markdown",
      requirements: ["Python 3"],
      changelog: ["Preview format for annotated notes."],
      repo_url: null,
      demo_media_path: null,
      status: "Prototype",
      long_description_md:
        "A notebook importer groups observations by asset and preserves the source filename for every entry.",
    },
    {
      slug: "contact-sheet",
      name: "Contact Sheet",
      purpose: "Compare an image with the copies produced by resizing or exporting it.",
      language: "Python",
      features: ["Thumbnail sheets", "Metadata comparison"],
      usage_example: "contact-sheet original.png export.png",
      requirements: ["Python 3"],
      changelog: ["Preview format for comparing image exports."],
      repo_url: null,
      demo_media_path: null,
      status: "Prototype",
      long_description_md:
        "A compact side-by-side view presents dimensions, file signatures and a thumbnail of each image.",
    },
  ],
  campaigns: [
    {
      slug: "paper-trail",
      title: "Operation Paper Trail",
      objective: "Trace how a photograph changed between exports.",
      approach: "Build a contact sheet, compare metadata and keep a record of each transformation.",
      outcome: "A reviewer can follow each comparison back to the original file.",
      impact: "medium",
      lessons:
        "Keep the original file separate from working copies and record the settings used for each export.",
      tool_records: [{ slug: "contact-sheet", name: "Contact Sheet" }],
      related_posts: [{ slug: "reading-contact-sheets", title: "Reading a contact sheet" }],
      tools: ["Contact Sheet"],
      links: [],
    },
  ],
  certifications: [
    {
      name: "Field Notes CTF",
      issuer: "Practice event",
      kind: "ctf",
      issued_on: null,
      verify_url: null,
      image_path: null,
      sort_order: 1,
    },
  ],
  ctf_events: [
    {
      name: "Field Notes CTF",
      year: 2026,
      team: null,
      rank: null,
      platform: null,
      certificate_image_path: null,
      writeup_post_id: null,
    },
  ],
  posts: [
    {
      slug: "reading-contact-sheets",
      title: "Reading a contact sheet",
      excerpt: "What changes when one photograph travels through three export settings?",
      content_md:
        "Start with the original dimensions. Compare each export at the same scale before interpreting differences in texture.",
      tags: ["Forensics"],
      published_at: "2026-12-04",
    },
    {
      slug: "notes-that-travel",
      title: "Notes another tester can use",
      excerpt: "A short handoff format for evidence collected during a practice assessment.",
      content_md:
        "Record the observation, its source and the open question. Keeping those three fields separate makes a handoff easier to review.",
      tags: ["Reporting"],
      published_at: "2026-11-20",
    },
    {
      slug: "after-the-ctf",
      title: "The morning after a CTF",
      excerpt: "Turning scattered team notes into a readable account of a challenge.",
      content_md:
        "Sort the notes by time and ask each teammate to annotate one decision. The finished account preserves uncertainty as well as the result.",
      tags: ["Field notes"],
      published_at: "2026-11-06",
    },
  ].map((post) => ({
    ...post,
    cover_path: null,
    status: "published",
    reading_time: 1,
    legacy_url: null,
  })),
  timeline_events: [
    {
      semester: 1,
      title: "Start a lab notebook",
      description: "Keep one dated page for each question explored in the lab.",
      first_seen: "2024-09",
      last_seen: "2024-12",
      sort_order: 1,
    },
    {
      semester: 3,
      title: "Write for another reader",
      description: "Turn the notes from one practice session into a reproducible report.",
      first_seen: "2025-09",
      last_seen: "2025-12",
      sort_order: 2,
    },
    {
      semester: 5,
      title: "Connect the evidence",
      description: "Collect reports, tools and project notes in a public dossier.",
      first_seen: "2026-09",
      last_seen: "2026-12",
      sort_order: 3,
    },
  ],
};

export function latestReports(posts: Post[]) {
  return posts
    .filter((post) => post.status === "published")
    .sort((a, b) => b.published_at.localeCompare(a.published_at))
    .slice(0, 3);
}
