import { NextResponse, type NextRequest } from "next/server";

import { adminArea, adminLink, adminScreens } from "@/lib/admin/config";
import { adminSession, SESSION_COOKIE } from "@/lib/admin/session";
import { getSiteUrl } from "@/lib/site/config";
import { sampleData } from "@/lib/content/sample-data";
import { routeSlug } from "@/lib/site/request";
import { createPortfolioClient } from "@/lib/supabase/client";
import { statusResponse } from "@/lib/site/status-response";
import { buildCsp } from "@/lib/security/csp";
import { legacyPostPath } from "@/lib/blog/legacy";
import { commentConfig } from "@/lib/blog/comments";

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
  requestHeaders.delete("x-portfolio-admin-route");

  const pathname = request.nextUrl.pathname;
  const legacy = legacyPostPath(pathname);
  if (legacy && (request.method === "GET" || request.method === "HEAD")) {
    try {
      const matches =
        process.env.PORTFOLIO_SAMPLE_DATA === "1"
          ? sampleData.posts.filter(
              (post) => post.legacy_url === legacy && post.status === "published",
            )
          : await createPortfolioClient()
              .from("posts")
              .select("slug")
              .in("legacy_url", [legacy, legacy.slice(0, -1)])
              .limit(2)
              .then(({ data, error }) => {
                if (error) throw error;
                return data;
              });
      const slug = routeSlug.safeParse(matches.length === 1 ? matches[0]?.slug : null);
      if (slug.success)
        return NextResponse.redirect(new URL("/blog/" + slug.data, getSiteUrl()), 301);
    } catch {
      return new NextResponse("Reports unavailable.", { status: 503 });
    }
  }
  if (pathname !== "/" && pathname.endsWith("/")) {
    const target = new URL(getSiteUrl());
    target.pathname = pathname.slice(0, -1);
    target.search = request.nextUrl.search;
    return NextResponse.redirect(target, 308);
  }
  const area = adminArea();
  let response: NextResponse;
  if (pathname === "/admin") {
    response = statusResponse(404, nonce);
  } else if (area && pathname === "/" + area) {
    const screen = request.nextUrl.searchParams.get("screen");
    const session = await adminSession(request.cookies.get(SESSION_COOKIE)?.value ?? "").catch(
      () => null,
    );
    const target =
      !session && screen !== "login"
        ? "login"
        : session && !session.elevated && screen !== "mfa"
          ? "mfa"
          : session?.elevated && (screen === "login" || screen === "mfa")
            ? "dashboard"
            : null;
    if (target) {
      response = NextResponse.redirect(new URL(adminLink(area, target), getSiteUrl()));
    } else if (screen && !adminScreens.some((value) => value === screen)) {
      response = statusResponse(404, nonce);
    } else {
      requestHeaders.set("x-portfolio-admin-route", "1");
      response = NextResponse.next({ request: { headers: requestHeaders } });
    }
    response.headers.set("Cache-Control", "no-store");
    response.headers.set("X-Robots-Tag", "noindex");
  } else {
    const status = await checkDetail(pathname);
    response = status
      ? statusResponse(status, nonce)
      : NextResponse.next({ request: { headers: requestHeaders } });
  }
  response.headers.set(
    "Content-Security-Policy",
    buildCsp({
      nonce,
      development: process.env.NODE_ENV === "development",
      frameSources:
        /^\/blog\/[a-z0-9-]+$/.test(pathname) && commentConfig() ? ["https://giscus.app"] : [],
    }),
  );

  return response;
}

export const config = {
  matcher: [
    /*
     * Every request except Next's build output and any path that ends in a
     * file extension (`/robots.txt`, `/feed.xml`, images, fonts) and the admin
     * API. Admin handlers validate their own sessions and stream bounded uploads.
     * Those paths are not documents and need no policy.
     */
    "/((?!_next/static|_next/image|api/admin/|[^/]+\\.[^/]+$).*)",
  ],
};
