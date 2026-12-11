import { readFile, writeFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";

import { Avatar } from "@/components/brand/avatar";
import { parseHex } from "@/lib/design/color";
import { TOKENS } from "@/lib/design/tokens.generated";

const light = TOKENS.light;

function token(name: string): string {
  const value = light[name];
  if (!value) throw new Error(`Missing brand token ${name}`);
  return value;
}

function svgBuffer(markup: string): Buffer {
  return Buffer.from(markup.replace(/var\((--[\w-]+)\)/g, (_, name: string) => token(name)));
}

function renderGrain(theme: "light" | "dark") {
  const ink = parseHex(TOKENS[theme]["--grain-ink"] ?? "");
  if (!ink) throw new Error(`Missing paper grain ink for ${theme}`);
  const noise = Buffer.alloc(96 * 96 * 4);
  let seed = 1534;
  for (let i = 0; i < noise.length; i += 4) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    noise[i] = ink.r;
    noise[i + 1] = ink.g;
    noise[i + 2] = ink.b;
    noise[i + 3] = (seed >>> 24) % 110;
  }
  return sharp(noise, { raw: { width: 96, height: 96, channels: 4 } })
    .png({ palette: true, colours: 24 })
    .toBuffer();
}

async function renderBrand() {
  const avatar = svgBuffer(renderToStaticMarkup(<Avatar />));
  const sizedAvatar = (size: number) => sharp(avatar).resize(size, size);
  const socialBackdrop = svgBuffer(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
      <rect width="1200" height="630" fill="var(--bg)"/>
      <path d="M0 0H470L903 630H520Z" fill="var(--honey)" opacity=".23"/>
      <rect x="29" y="29" width="1142" height="572" rx="22" fill="none" stroke="var(--border)"/>
      <rect x="401" y="116" width="398" height="398" rx="36" fill="var(--surface)" stroke="var(--border)"/>
    </svg>`,
  );
  const share = await sharp(socialBackdrop)
    .composite([{ input: await sizedAvatar(346).png().toBuffer(), gravity: "centre" }])
    .png({ palette: true, quality: 95 })
    .toBuffer();

  const assets = {
    "public/brand/k4os-avatar.svg": avatar,
    "public/brand/paper-grain.png": await renderGrain("light"),
    "public/brand/paper-grain-dark.png": await renderGrain("dark"),
    "app/icon1.png": await sizedAvatar(16).png().toBuffer(),
    "app/icon2.png": await sizedAvatar(32).png().toBuffer(),
    "app/apple-icon.png": await sizedAvatar(154)
      .extend({ top: 13, bottom: 13, left: 13, right: 13, background: token("--surface") })
      .flatten({ background: token("--surface") })
      .png()
      .toBuffer(),
    "app/opengraph-image.png": share,
  };
  for (const [path, bytes] of Object.entries(assets)) {
    if (process.argv.includes("--check")) {
      if (!(await readFile(path)).equals(bytes)) throw new Error(`Regenerate ${path}`);
    } else {
      await writeFile(path, bytes);
    }
  }
}

void renderBrand().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
