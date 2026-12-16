import { createPortfolioClient } from "@/lib/supabase/client";
import { checkQuery, storagePath } from "@/lib/site/request";

const allowed = new Set(["image/png", "image/jpeg", "image/webp", "image/avif", "video/mp4"]);
export async function GET(request: Request, { params }: RouteContext<"/media/[...key]">) {
  const invalid = checkQuery(request);
  if (invalid) return invalid;
  const { key } = await params;
  if (key.join("/").length > 512) return new Response(null, { status: 414 });
  if (!storagePath.safeParse(key).success) return new Response(null, { status: 400 });
  if (process.env.PORTFOLIO_SAMPLE_DATA === "1") return new Response(null, { status: 404 });
  const { data } = createPortfolioClient()
    .storage.from("portfolio-public")
    .getPublicUrl(key.join("/"));
  const range = request.headers.get("range");
  if (range && !/^bytes=(?:[0-9]{1,12}-[0-9]{0,12}|-[0-9]{1,12})$/.test(range))
    return new Response(null, { status: 416 });
  const source = await fetch(data.publicUrl, {
    redirect: "error",
    headers: range ? { range } : {},
    signal: AbortSignal.timeout(8000),
  });
  if (source.status === 416) return new Response(null, { status: 416 });
  if (!source.ok) return new Response(null, { status: source.status >= 500 ? 502 : 404 });
  const contentType = source.headers.get("content-type") ?? "";
  if (!allowed.has(contentType)) return new Response(null, { status: 415 });
  const headers = new Headers({
    "Content-Type": contentType,
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=60",
  });
  for (const name of ["content-length", "content-range", "accept-ranges"]) {
    const value = source.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(source.body, { status: source.status, headers });
}
