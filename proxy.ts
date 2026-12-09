import { NextResponse, type NextRequest } from "next/server";

import { buildCsp } from "@/lib/security/csp";

/**
 * Runs before every document request. Its one job is the per-request
 * Content Security Policy: a fresh nonce is generated, handed to the render
 * as the `x-nonce` request header, and sent to the browser in the response.
 *
 * Static headers that never change (HSTS, referrer policy and so on) are set
 * in `next.config.ts`, where they also cover files served from `public/`.
 */
export function proxy(request: NextRequest): NextResponse {
  const nonce = Buffer.from(crypto.randomUUID()).toString("base64");

  const requestHeaders = new Headers(request.headers);
  // Forwarded to the renderer only. Never set it on the response: that would
  // expose the nonce to scripts reading response headers.
  requestHeaders.set("x-nonce", nonce);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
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
