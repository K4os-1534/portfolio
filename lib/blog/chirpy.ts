import { createHash } from "node:crypto";
import { posix } from "node:path";
import { parse } from "yaml";
import { legacyPostPath } from "./legacy";
import { readingMinutes, tagSlug } from "./posts";

const imageExtension = /\.(?:png|jpe?g|webp|gif|avif)$/i;
const prompts: Record<string, string> = {
  tip: "TIP",
  info: "INFO",
  warning: "WARNING",
  danger: "DANGER",
};

export function chirpyTimestamp(value: unknown) {
  if (typeof value !== "string") throw new Error("Missing date.");
  const normalized = value
    .trim()
    .replace(/^(\d{4}-\d{2}-\d{2})\s+/, "$1T")
    .replace(/\s+([+-]\d{2}):?(\d{2})$/, "$1:$2");
  const iso = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})?)?$/;
  const timestamp = Date.parse(
    normalized.length === 10 || /(?:Z|[+-]\d{2}:\d{2})$/.test(normalized)
      ? normalized
      : normalized + "Z",
  );
  if (!iso.test(normalized) || !Number.isFinite(timestamp)) throw new Error("Unsupported date.");
  return new Date(timestamp).toISOString();
}

function list(value: unknown) {
  return (Array.isArray(value) ? value : typeof value === "string" ? value.split(/\s+/) : [])
    .filter((entry): entry is string => typeof entry === "string" && Boolean(entry.trim()))
    .map((entry) => entry.trim());
}

export function convertChirpy(
  filename: string,
  source: string,
  exists: (path: string) => boolean,
  site: { url: string; permalink: string },
) {
  const name = /^(\d{4})-(\d{2})-(\d{2})-(.+)\.(?:md|markdown)$/i.exec(filename);
  if (!name) throw new Error("Invalid Jekyll post filename.");
  const front = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n/.exec(source);
  if (!front) throw new Error("Missing YAML front matter.");
  const header = parse(front[1] ?? "", { maxAliasCount: 0 }) as Record<string, unknown> | null;
  if (!header || typeof header.title !== "string" || !header.title.trim())
    throw new Error("Missing title.");
  const slug = tagSlug(typeof header.slug === "string" ? header.slug : (name[4] ?? ""));
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error("Unsupported post slug.");
  const date = chirpyTimestamp(header.date ?? name[1] + "-" + name[2] + "-" + name[3]);
  const categories = list(header.categories);
  const tags = [...new Set([...list(header.tags), ...categories])];
  const permalink = (
    typeof header.permalink === "string" ? header.permalink : site.permalink
  ).replace(
    /:(title|slug|year|month|day|categories)\b/g,
    (_, field: string) =>
      ({
        title: slug,
        slug,
        year: name[1],
        month: name[2],
        day: name[3],
        categories: categories.map(tagSlug).join("/"),
      })[field] ?? "",
  );
  const legacy = legacyPostPath(permalink);
  if (!legacy) throw new Error("Permalink is outside the supported /posts/ pattern.");

  const warnings = new Set<string>();
  const assets = new Map<string, string>();
  let imagesWithoutAlt = 0;
  const base = typeof header.img_path === "string" ? header.img_path : "";
  function image(value: string) {
    let input = value.trim().replace(/^<|>$/g, "");
    if (input.startsWith(site.url + "/")) input = input.slice(site.url.length);
    if (/^[a-z][a-z\d+.-]*:/i.test(input) || input.startsWith("//")) {
      warnings.add("External image requires a reviewed local copy.");
      return value;
    }
    try {
      input = decodeURIComponent(input);
    } catch {
      warnings.add("Malformed image path.");
      return value;
    }

    const candidate = (input.startsWith("/") ? input : posix.join(base, input)).replace(/^\//, "");
    if (
      !candidate.startsWith("assets/") ||
      candidate.split("/").some((part) => part === ".." || part === ".") ||
      !imageExtension.test(candidate) ||
      !exists(candidate)
    ) {
      warnings.add("Missing or unsupported local image.");
      return value;
    }
    const hash = createHash("sha256").update(candidate).digest("hex").slice(0, 16);
    const destination = "chirpy/" + slug + "/" + hash + ".webp";
    assets.set(candidate, destination);
    return "/media/" + destination;
  }

  const sourceBody = source.slice(front[0].length).replace(/\r\n/g, "\n");
  let fence = "";
  const codeLines = new Set<number>();
  const lines = sourceBody.split("\n").map((line, index) => {
    const delimiters = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (fence) {
      codeLines.add(index);
      if (delimiters?.[1]?.startsWith(fence) && !delimiters[2]?.trim()) fence = "";
      return line;
    }
    if (delimiters?.[1]) {
      codeLines.add(index);
      fence = delimiters[1];
      return line;
    }
    let converted = line
      .replace(
        /{%\s*link\s+(_posts\/)?\d{4}-\d{2}-\d{2}-([a-z0-9-]+)\.(?:md|markdown)\s*%}/g,
        "/blog/$2",
      )
      .replace(/{%\s*post_url\s+\d{4}-\d{2}-\d{2}-([a-z0-9-]+)\s*%}/g, "/blog/$1")
      .replace(/{{\s*site\.(?:baseurl|url)\s*}}/g, "")
      .replace(/{{\s*(['"])(\/[^'"\s]+)\1\s*\|\s*(?:relative_url|absolute_url)\s*}}/g, "$2")
      .replace(
        /^(\s*){%\s*include\s+image\.html\s+src="([^"]+)"\s+alt="([^"]+)"\s*%}\s*$/g,
        "$1![$3]($2)",
      );
    converted = converted.replace(
      /!\[([^\]]*)\]\((<[^>]+>|[^\s)]+)([^)]*\))\s*(?:{:[^}]+})?/g,
      (_, alt: string, url: string, suffix: string) => {
        if (!alt.trim()) imagesWithoutAlt++;
        return "![" + alt + "](" + image(url) + suffix;
      },
    );
    converted = converted.replace(
      /^(\[[^\]]+\]:\s*)(\/?assets\/[^\s]+)(.*)$/,
      (_, prefix: string, url: string, suffix: string) => prefix + image(url) + suffix,
    );
    converted = converted.replace(/\]\(\/posts\/([a-z0-9-]+)\/?(?=[)#])/g, "](/blog/$1");
    if (/{[%{]/.test(converted)) warnings.add("Unconverted Liquid syntax.");
    return converted;
  });

  let quoteStart = -1;
  for (let index = 0; index < lines.length; index++) {
    const line = lines[index]!;
    if (codeLines.has(index)) {
      quoteStart = -1;
      continue;
    }
    if (/^\s*>/.test(line)) {
      if (quoteStart < 0) quoteStart = index;
      continue;
    }
    const prompt = /^\s*{:\s*\.prompt-(tip|info|warning|danger)\s*}\s*$/.exec(line);
    if (prompt && quoteStart >= 0) {
      lines[quoteStart] = "> [!" + prompts[prompt[1]!] + "]\n" + lines[quoteStart];
      lines[index] = "";
    } else if (/^\s*{:\s*\./.test(line)) warnings.add("Unconverted Kramdown attribute.");
    quoteStart = -1;
  }

  const cover =
    typeof header.image === "string"
      ? header.image
      : header.image && typeof header.image === "object" && "path" in header.image
        ? header.image.path
        : null;
  const coverPath = typeof cover === "string" ? image(cover) : null;
  const content = lines.join("\n").trim();
  const excerpt =
    typeof header.description === "string"
      ? header.description
      : (content.split("\n").find((line) => /^[\p{L}\p{N}]/u.test(line)) ?? header.title);
  return {
    post: {
      slug,
      title: header.title.trim(),
      excerpt: excerpt.trim().slice(0, 1000),
      content_md: content,
      tags,
      legacy_url: legacy,
      cover_path: coverPath?.startsWith("/media/") ? coverPath.slice(7) : null,
      status: "draft" as const,
      is_public: false,
      is_sample: false,
      published_at: date,
      source_date:
        typeof header.date === "string"
          ? header.date.trim().slice(0, 10)
          : name.slice(1, 4).join("-"),
      pinned: header.pin === true,
      reading_time: readingMinutes(content),
    },
    source: {
      filename,
      categories,
      originalDate: header.date ?? date,
      pinned: header.pin === true,
      math: header.math === true,
      mermaid: header.mermaid === true,
      imagesWithoutAlt,
    },
    assets: [...assets].map(([from, to]) => ({ from, to })),
    redirect: { source: legacy, destination: "/blog/" + slug, status: 301 },
    warnings: [...warnings],
  };
}
