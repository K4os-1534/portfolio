import { NextResponse } from "next/server";
import { TOKENS } from "@/lib/design/tokens.generated";
import { failures } from "./status";

// Proxy sends these statuses before the App Router can stream a success response.
export function statusResponse(status: 404 | 500, nonce: string) {
  const { badge, title, description } = failures[status];
  const light = TOKENS.light,
    dark = TOKENS.dark;
  return new NextResponse(
    `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${title} · K4os</title>
<style nonce="${nonce}">
  :root{color-scheme:light dark;--page:${light["--bg"]};--ink:${light["--text"]};--accent:${light["--ember-ink"]}}
  @media(prefers-color-scheme:dark){:root{--page:${dark["--bg"]};--ink:${dark["--text"]};--accent:${dark["--ember-ink"]}}}
  body{margin:0;background:var(--page);color:var(--ink);font:1rem/1.65 system-ui,sans-serif}
  main{max-width:42rem;margin:0 auto;padding:clamp(2rem,10vw,7rem) 1.25rem}
  h1{font:500 clamp(2rem,6vw,3.5rem)/1.15 Georgia,serif}
  img{display:block;width:7rem;height:auto;margin:1.5rem 0;transform:rotate(-7deg)}
  a{display:inline-flex;align-items:center;min-height:44px;color:var(--accent)}
  a:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
</style></head><body><main><p>${badge}</p><h1>${title}</h1><p>${description}</p><img alt="" width="120" height="120" src="/brand/k4os-avatar.svg"><a href="/">Back to the profile</a></main></body></html>`,
    {
      status,
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex",
      },
    },
  );
}
