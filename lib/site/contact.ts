import { channels } from "@/lib/content/sample-data";

export const HANDLE_KINDS = ["github", "htb", "thm", "linkedin", "discord"] as const;
export type HandleKind = (typeof HANDLE_KINDS)[number];

export const HANDLE_LABELS: Record<HandleKind, string> = {
  github: "GitHub",
  htb: "Hack The Box",
  thm: "TryHackMe",
  linkedin: "LinkedIn",
  discord: "Discord",
};

const hosts: Record<HandleKind, readonly string[]> = {
  github: ["github.com"],
  htb: ["hackthebox.com", "www.hackthebox.com", "app.hackthebox.com", "academy.hackthebox.com"],
  thm: ["tryhackme.com", "www.tryhackme.com"],
  linkedin: ["linkedin.com", "www.linkedin.com"],
  discord: ["discord.com", "discord.gg"],
};

export interface Handle {
  kind: HandleKind;
  url: string;
}

export function publicHandles(rows: readonly { kind: string; url: string | null }[]): Handle[] {
  return HANDLE_KINDS.flatMap((kind) => {
    for (const row of rows) {
      if (row.kind !== kind || !row.url) continue;
      try {
        const url = new URL(row.url);
        if (
          url.protocol === "https:" &&
          !url.username &&
          !url.password &&
          !url.port &&
          hosts[kind].includes(url.hostname) &&
          url.pathname !== "/"
        ) {
          return [{ kind, url: url.href }];
        }
      } catch {
        continue;
      }
    }
    return kind === "github" ? [{ kind, url: channels.github }] : [];
  });
}

export function contactEmail(fragments: unknown): string | undefined {
  if (
    !Array.isArray(fragments) ||
    fragments.length < 2 ||
    fragments.length > 8 ||
    fragments.some((fragment) => typeof fragment !== "string" || !fragment || fragment.length > 256)
  )
    return;
  const [name, ...domain] = fragments as string[];
  const address = name + "@" + domain.join("");
  if (
    address.length > 254 ||
    !name ||
    name.length > 64 ||
    !/^[a-z\d_%+\-]+(?:\.[a-z\d_%+\-]+)*@[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?(?:\.[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?)+$/i.test(
      address,
    )
  )
    return;
  return address;
}
