import { readFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { checkQuery, storagePath } from "@/lib/site/request";

export async function GET(request: Request) {
  const invalid = checkQuery(request);
  if (invalid) return invalid;
  const key = process.env.PORTFOLIO_PUBLIC_CV_PATH;
  let file: Uint8Array<ArrayBuffer>;
  if (key) {
    const endpoint = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secret = process.env.SUPABASE_SECRET_KEY;
    const checksum = process.env.PORTFOLIO_PUBLIC_CV_SHA256;
    if (
      !endpoint ||
      !secret ||
      !checksum?.match(/^[a-f0-9]{64}$/) ||
      !storagePath.safeParse(key.split("/")).success
    )
      return new Response("CV unavailable.", { status: 503 });
    const db = createClient(endpoint, secret, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await db.storage.from("portfolio-cv").download(key);
    if (error || !data || data.size > 5242880 || data.type !== "application/pdf")
      return new Response("CV unavailable.", { status: 503 });
    file = new Uint8Array(await data.arrayBuffer());
    if (
      Buffer.from(file.subarray(0, 5)).toString() !== "%PDF-" ||
      createHash("sha256").update(file).digest("hex") !== checksum
    )
      return new Response("CV unavailable.", { status: 503 });
  } else {
    file = new Uint8Array(await readFile(path.join(process.cwd(), "app/cv/sample-dossier.pdf")));
  }
  return new Response(file, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${key ? "K4os-CV.pdf" : "K4os-SAMPLE-dossier.pdf"}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-store",
    },
  });
}
