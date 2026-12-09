import { absoluteUrl } from "@/lib/site/config";
import { channels } from "@/lib/content/sample-data";
export function GET() {
  return new Response(
    [
      `Contact: ${channels.github}`,
      "Expires: 2027-12-01T00:00:00Z",
      "Preferred-Languages: en",
      `Canonical: ${absoluteUrl("/.well-known/security.txt")}`,
      "",
    ].join("\n"),
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
}
