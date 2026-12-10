import { createCipheriv, createDecipheriv, createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { createClient, type Session } from "@supabase/supabase-js";
import { z } from "zod";
import { createPortfolioClient } from "@/lib/supabase/client";
import { getSiteUrl } from "@/lib/site/config";
import type { Database } from "@/supabase/types/database";

export const SESSION_COOKIE = "k4os-admin";
const cookieShape = z.object({
  access_token: z.string().max(2500),
  refresh_token: z.string().max(400),
  expires_at: z.number().int(),
});

function key() {
  const secret = process.env.ADMIN_SESSION_KEY;
  if (!secret || !/^[0-9a-f]{64}$/i.test(secret)) throw new Error("ADMIN_SESSION_KEY is required.");
  return Buffer.from(secret, "hex");
}
export function sessionEnvelope(
  session: Pick<Session, "access_token" | "refresh_token" | "expires_at">,
) {
  const value = cookieShape.parse({
    ...session,
    expires_at: Math.min(session.expires_at ?? 0, Math.floor(Date.now() / 1000) + 3600),
  });
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value)), cipher.final()]);
  return {
    value: Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString("base64url"),
    expiresAt: value.expires_at,
  };
}
export function unpackSession(value: string | undefined) {
  if (!value || value.length > 3900) return null;
  try {
    const bytes = Buffer.from(value, "base64url");
    const decipher = createDecipheriv("aes-256-gcm", key(), bytes.subarray(0, 12));
    decipher.setAuthTag(bytes.subarray(12, 28));
    const decoded = cookieShape.parse(
      JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString()),
    );
    return decoded.expires_at > Math.floor(Date.now() / 1000) ? decoded : null;
  } catch {
    return null;
  }
}
export async function writeSession(
  session: Pick<Session, "access_token" | "refresh_token" | "expires_at">,
) {
  const envelope = sessionEnvelope(session);
  (await cookies()).set(SESSION_COOKIE, envelope.value, {
    httpOnly: true,
    sameSite: "strict",
    secure: getSiteUrl().startsWith("https:"),
    path: "/",
    expires: new Date(envelope.expiresAt * 1000),
  });
}
export async function clearSession() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function adminSession(value?: string) {
  const token = unpackSession(value ?? (await cookies()).get(SESSION_COOKIE)?.value);
  if (!token) return null;
  const client = createPortfolioClient();
  const session = await client.auth.setSession({
    access_token: token.access_token,
    refresh_token: token.refresh_token,
  });
  if (session.error || !session.data.session) return null;
  const identity = await client.rpc("is_admin_identity");
  if (identity.error || !identity.data) return null;
  const elevated = await client.rpc("is_admin");
  return { client, elevated: !elevated.error && elevated.data === true, token };
}
export function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
    key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Admin backing service is unavailable.");
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
export async function consumeAttempt(group: string, value: string, limit: number, seconds: number) {
  const hash = createHmac("sha256", key())
    .update(group + "\0" + value)
    .digest("hex");
  const { data, error } = await serviceClient().rpc("consume_rate_limit", {
    key_hash: hash,
    max_hits: limit,
    window_seconds: seconds,
  });
  if (error) throw new Error("Login protection is unavailable.");
  return data;
}
