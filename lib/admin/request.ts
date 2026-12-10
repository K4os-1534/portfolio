import { getSiteUrl } from "@/lib/site/config";
export class InputError extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
export function requireOrigin(request: Request) {
  if (request.headers.get("origin") !== getSiteUrl())
    throw new InputError("Request origin was refused.", 403);
}
export async function readBody(request: Request, max: number) {
  if (Number(request.headers.get("content-length")) > max)
    throw new InputError("The request is too large.", 413);
  const reader = request.body?.getReader();
  if (!reader) return Buffer.alloc(0);
  let size = 0;
  const chunks: Uint8Array[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > max) throw new InputError("The request is too large.", 413);
      chunks.push(value);
    }
    return Buffer.concat(chunks);
  } finally {
    await reader.cancel();
  }
}
export async function jsonBody(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    throw new InputError("Expected a JSON request.", 415);
  const body = await readBody(request, 131072);
  try {
    return JSON.parse(body.toString("utf8")) as unknown;
  } catch {
    throw new InputError("Invalid JSON.");
  }
}
