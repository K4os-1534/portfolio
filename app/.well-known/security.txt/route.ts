import { absoluteUrl } from "@/lib/site/config";
import { channels } from "@/lib/content/sample-data";
import { checkQuery } from "@/lib/site/request";

export function GET(request: Request) {
  const invalid = checkQuery(request);
  if (invalid) return invalid;
  const canonical = absoluteUrl("/.well-known/security.txt");
  const fields = [
    `Contact: ${channels.github}`,
    "Expires: 2027-12-01T00:00:00Z",
    "Preferred-Languages: en",
  ];
  if (canonical.startsWith("https:"))
    fields.push(`Canonical: ${canonical}`, `Policy: ${absoluteUrl("/security")}`);
  return new Response(fields.join("\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
