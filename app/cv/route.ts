import { readFile } from "node:fs/promises";
import path from "node:path";

export async function GET() {
  const file = await readFile(path.join(process.cwd(), "app/cv/sample-dossier.pdf"));
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="K4os-SAMPLE-dossier.pdf"',
      "X-Content-Type-Options": "nosniff",
    },
  });
}
