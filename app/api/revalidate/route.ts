import { timingSafeEqual, createHash } from "node:crypto";
import { revalidateTag } from "next/cache";
import { PUBLIC_CONTENT_TAG } from "@/lib/supabase/public";
import { checkQuery } from "@/lib/site/request";

const digest = (text: string) => createHash("sha256").update(text).digest();

export async function POST(request: Request) {
  const invalid = checkQuery(request);
  if (invalid) return invalid;
  const authorization = request.headers.get("authorization") ?? "";
  if (authorization.length > 1024) return new Response(null, { status: 431 });
  const secret = process.env.PORTFOLIO_REVALIDATE_SECRET;
  if (!secret || !timingSafeEqual(digest("Bearer " + secret), digest(authorization)))
    return new Response(null, { status: 401 });
  if (Number(request.headers.get("content-length")) > 1024)
    return new Response("Request too large.", { status: 413 });
  if (Number(request.headers.get("content-length")) > 0)
    return new Response("This endpoint accepts an empty body.", { status: 415 });

  if (request.body) {
    const reader = request.body.getReader();
    try {
      const { done, value } = await reader.read();
      if (!done && value?.byteLength)
        return new Response("This endpoint accepts an empty body.", { status: 415 });
    } finally {
      await reader.cancel();
    }
  }
  revalidateTag(PUBLIC_CONTENT_TAG, { expire: 0 });
  return new Response(null, { status: 204 });
}
