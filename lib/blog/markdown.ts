import type { Root, RootContent } from "mdast";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkMath from "remark-math";
import remarkGfm from "remark-gfm";

function plainText(node: RootContent): string {
  if ("children" in node) return node.children.map(plainText).join("");
  if (node.type === "image") return node.alt ?? "";
  return node.type === "text" || node.type === "inlineCode" ? node.value : "";
}

export function headings(tree: Root) {
  const used = new Set<string>();
  const levels: number[] = [];
  return tree.children.flatMap((node) => {
    if (node.type !== "heading") return [];
    while (levels.length && levels.at(-1)! >= node.depth) levels.pop();
    levels.push(node.depth);
    node.depth = Math.min(levels.length, 5) as typeof node.depth;
    const title = plainText(node).trim() || "Section";
    const base =
      "section-" +
      (title
        .toLowerCase()
        .match(/[\p{L}\p{N}]+/gu)
        ?.join("-") || "heading");
    let id = base;
    for (let suffix = 2; used.has(id); suffix++) id = base + "-" + suffix;
    used.add(id);
    node.data = { ...node.data, hProperties: { id } };
    return [{ id, title, level: node.depth + 1 }];
  });
}

export function parseArticle(markdown: string) {
  return unified().use(remarkParse).use(remarkGfm).use(remarkMath).parse(markdown);
}

export function remarkArticle() {
  return (tree: Root) => {
    headings(tree);
  };
}

const localImage = /^\/(?:media\/|images\/|art\/)[a-z0-9_/-]+\.(?:png|jpe?g|webp|gif|avif)$/i;
export function articleUrl(url: string, key: string) {
  if (key === "src") return localImage.test(url) && !url.includes("//") ? url : "";
  if (key !== "href" || /[\u0000-\u0020\\]/u.test(url)) return "";
  if (url.startsWith("#") || (url.startsWith("/") && !url.startsWith("//"))) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : "";
  } catch {
    return "";
  }
}
