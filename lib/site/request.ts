import { z } from "zod";

export const storagePath = z
  .array(z.string().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$/))
  .min(1)
  .max(5);
export const routeSlug = z
  .string()
  .max(160)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export function checkQuery(
  request: Request,
  allowed: readonly string[] = [],
): Response | undefined {
  const { search, searchParams } = new URL(request.url);
  if (search.length > 2048) return new Response("Query too long.", { status: 414 });
  for (const key of searchParams.keys()) {
    if (!allowed.includes(key) || searchParams.getAll(key).length !== 1)
      return new Response("Invalid query.", { status: 400 });
  }
}
