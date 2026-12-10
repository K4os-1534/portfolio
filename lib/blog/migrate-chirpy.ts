import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { parse } from "yaml";
import sharp from "sharp";
import { convertChirpy } from "./chirpy";

export async function migrateChirpy(input: string, output?: string) {
  const root = realpathSync(input);
  const config = parse(readFileSync(join(root, "_config.yml"), "utf8"), { maxAliasCount: 0 });
  const site = {
    url: typeof config.url === "string" ? new URL(config.url).origin : "https://example.invalid",
    permalink:
      config.defaults?.find((row: { scope?: { type?: string } }) => row.scope?.type === "posts")
        ?.values?.permalink ??
      config.permalink ??
      "/posts/:title/",
  };
  function sourceAsset(relative: string) {
    const candidate = join(root, relative);
    if (!existsSync(candidate)) return null;
    const file = realpathSync(candidate);
    return file.startsWith(root + sep) ? file : null;
  }
  const posts = readdirSync(join(root, "_posts"))
    .filter((name) => /\.(?:md|markdown)$/i.test(name))
    .sort()
    .map((name) =>
      convertChirpy(
        name,
        readFileSync(join(root, "_posts", name), "utf8"),
        (path) => sourceAsset(path) !== null,
        site,
      ),
    );
  const redirects = posts.map(({ redirect }) => redirect);
  if (!posts.length) throw new Error("No Chirpy posts found.");
  if (
    new Set(redirects.map((row) => row.source)).size !== posts.length ||
    new Set(redirects.map((row) => row.destination)).size !== posts.length
  )
    throw new Error("Duplicate legacy or destination URL.");
  const report = posts.map(({ source, post, assets, warnings }) => ({
    ...source,
    publishedAt: post.published_at,
    legacyUrl: post.legacy_url,
    assets: assets.length,
    warnings,
  }));
  if (output) {
    const target = resolve(output);
    mkdirSync(target);
    function json(name: string, content: unknown) {
      writeFileSync(join(target, name), JSON.stringify(content, null, 2) + "\n", { flag: "wx" });
    }
    for (const { assets } of posts)
      for (const { from, to } of assets) {
        const source = sourceAsset(from);
        if (!source) throw new Error("Asset disappeared during conversion.");
        const targetFile = join(target, "assets", to);
        mkdirSync(dirname(targetFile), { recursive: true });
        await sharp(source, { limitInputPixels: 24_000_000, failOn: "error" })
          .rotate()
          .resize({ width: 2400, height: 2400, fit: "inside", withoutEnlargement: true })
          .webp({ quality: 90 })
          .toFile(targetFile);
      }
    json(
      "posts.json",
      posts.map(({ post }) => post),
    );
    json("redirects.json", redirects);
    json("report.json", report);
  }
  return { mode: output ? "--output" : "--dry-run", posts: report, redirects };
}
