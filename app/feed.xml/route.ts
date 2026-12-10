import { getPortfolio } from "@/lib/supabase/public";
import { absoluteUrl, SITE } from "@/lib/site/config";
import { checkQuery } from "@/lib/site/request";
function xml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;" })[character]!,
  );
}
export async function GET(request: Request) {
  const invalid = checkQuery(request);
  if (invalid) return invalid;
  const { data } = await getPortfolio();
  const items = data.posts
    .filter((post) => post.is_sample === false)
    .slice(0, 20)
    .map((post) => {
      const url = xml(absoluteUrl("/blog/" + post.slug));
      return `<item><title>${xml(post.title)}</title><link>${url}</link><guid>${url}</guid><description>${xml(post.excerpt)}</description><pubDate>${new Date(post.published_at).toUTCString()}</pubDate></item>`;
    });
  const body = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(SITE.title)}</title><link>${xml(absoluteUrl("/blog"))}</link><description>Public intel reports</description>${items.join("")}</channel></rss>`;
  return new Response(body, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
