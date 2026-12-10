import { NextResponse, type NextRequest } from "next/server";

import { sampleData } from "@/lib/content/sample-data";
import { routeSlug } from "@/lib/site/request";
import { createPortfolioClient } from "@/lib/supabase/client";
import { statusResponse } from "@/lib/site/status-response";
import { buildCsp } from "@/lib/security/csp";

const detailTables = { blog: "posts", tools: "tools", campaigns: "campaigns" } as const;

async function checkDetail(pathname: string) {
  const match = /^\/(blog|tools|campaigns)\/([^/]+)\/?$/.exec(pathname);
  if (!match) return;
  const area = match[1] as keyof typeof detailTables;
  const parsed = routeSlug.safeParse(match[2]);
  if (!parsed.success) return 404 as const;
  const table = detailTables[area];
  try {
    const found =
      process.env.PORTFOLIO_SAMPLE_DATA === "1"
        ? sampleData[table].some(
            (row) =>
              row.slug === parsed.data && (!("published_at" in row) || row.status === "published"),
          )
        : await createPortfolioClient()
            .from(table)
            .select("id")
            .eq("slug", parsed.data)
            .maybeSingle()
            .then(({ data, error }) => {
              if (error) throw error;
              return Boolean(data);
            });
    if (!found) return 404 as const;
  } catch {
    return 500 as const;
  }
}

// Resolve missing detail records before Cache Components can stream a 200 shell.
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const requestHeaders = new Headers(request.headers);
  // Forwarded to the renderer only. Never set it on the response: that would
  // expose the nonce to scripts reading response headers.
  requestHeaders.set("x-nonce", nonce);

  const status = await checkDetail(request.nextUrl.pathname);
  const response = status
    ? statusResponse(status, nonce)
    : NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set(
    "Content-Security-Policy",
    buildCsp({ nonce, development: process.env.NODE_ENV === "development" }),
  );

  return response;
}

export const config = {
  matcher: [
    /*
     * Every request except Next's build output and any path that ends in a
     * file extension (`/robots.txt`, `/feed.xml`, images, fonts). Those are
     * not documents and need no policy.
     */
    "/((?!_next/static|_next/image|[^/]+\\.[^/]+$).*)",
  ],
};
