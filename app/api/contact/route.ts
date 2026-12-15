import { checkQuery } from "@/lib/site/request";
import { getPublicContact } from "@/lib/supabase/public";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

export async function GET(request: Request) {
  const invalid = checkQuery(request);
  if (invalid) return invalid;
  try {
    return Response.json(await getPublicContact(), { headers });
  } catch {
    return Response.json(
      { error: "Contact details could not be loaded." },
      { status: 503, headers },
    );
  }
}
