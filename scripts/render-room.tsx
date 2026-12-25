import { readFile, writeFile } from "node:fs/promises";
import { gzipSync } from "node:zlib";
import { renderToStaticMarkup } from "react-dom/server";
import { RoomArt, ROOM_SIZES, type RoomFormat } from "@/components/illustrations/room-art";
import { TOKENS } from "@/lib/design/tokens.generated";

const check = process.argv.includes("--check");
let total = 0;

async function renderRoom() {
  for (const theme of ["light", "dark"] as const) {
    for (const format of Object.keys(ROOM_SIZES) as RoomFormat[]) {
      for (const layer of ["back", "desk"] as const) {
        const filename = `public/illustrations/room-${theme}-${format}-${layer}.svg`;
        const markup = renderToStaticMarkup(<RoomArt format={format} layer={layer} />);
        const bytes = Buffer.from(
          markup.replace(/var\((--[\w-]+)\)/g, (_, name: string) => {
            const value = TOKENS[theme][name] ?? TOKENS.light[name];
            if (!value) throw new Error("Missing room token " + name);
            return value;
          }) + "\n",
        );
        if (check) {
          if (!(await readFile(filename)).equals(bytes)) throw new Error("Regenerate " + filename);
        } else {
          await writeFile(filename, bytes);
        }
        const compressed = gzipSync(bytes).length;
        console.log(`${filename} ${bytes.length} bytes · ${compressed} gzip`);
        total += compressed;
      }
    }
  }
  for (const file of [
    "k4os-avatar.svg",
    "paper-grain.png",
    "paper-grain-dark.png",
    "plaster.png",
  ]) {
    const bytes = await readFile("public/brand/" + file);
    const compressed = gzipSync(bytes).length;
    console.log(`${file} ${bytes.length} bytes · ${compressed} gzip`);
    total += compressed;
  }
  console.log(`All room variants, avatar and grain · ${total}/150000 gzipped bytes`);
  if (total > 150_000) throw new Error("Home illustrations exceed the scene budget.");
}

void renderRoom().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
