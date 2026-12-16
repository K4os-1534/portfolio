import { readFile, writeFile } from "node:fs/promises";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";

import { Avatar } from "@/components/brand/avatar";
import { RoomArt, type RoomLayer } from "@/components/illustrations/room-art";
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
  const socialLayer = (layer: RoomLayer) =>
    sharp(svgBuffer(renderToStaticMarkup(<RoomArt format="wide" layer={layer} />)))
      .resize(1200, 630, { fit: "fill" })
      .png()
      .toBuffer();
  const [backdrop, desk, subject] = await Promise.all([
    socialLayer("back"),
    socialLayer("desk"),
    sizedAvatar(330).png().toBuffer(),
  ]);
  const share = await sharp(backdrop)
    .composite([
      { input: subject, left: 435, top: 131 },
      { input: desk, left: 0, top: 0 },
    ])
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
