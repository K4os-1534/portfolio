import { z } from "zod";
import { createPortfolioClient } from "@/lib/supabase/client";
import { adminSession, clearSession, consumeAttempt, serviceClient, writeSession } from "./session";
import { InputError } from "./request";

export const loginError = "Sign-in failed. Check your credentials or try again later.";
const signInSchema = z
  .object({ email: z.email().max(254), password: z.string().min(1).max(256) })
  .strict();

export async function login(payload: unknown) {
  const input = signInSchema.safeParse(payload);
  if (!input.success) throw new InputError(loginError, 401);
  const email = input.data.email.toLowerCase();
  const [address, global] = await Promise.all([
    consumeAttempt("login", email, 5, 300),
    consumeAttempt("login", "all", 60, 300),
  ]);
  if (!address || !global) throw new InputError(loginError, 429);
  const client = createPortfolioClient();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password: input.data.password,
  });
  if (error || !data.session) throw new InputError(loginError, 401);
  const identity = await client.rpc("is_admin_identity");
  if (identity.error || !identity.data) {
    await client.auth.signOut({ scope: "local" });
    throw new InputError(loginError, 401);
  }
  await writeSession(data.session);
}

export async function beginMfa(session: NonNullable<Awaited<ReturnType<typeof adminSession>>>) {
  const { data, error } = await session.client.auth.mfa.listFactors();
  if (error) throw new InputError("Unable to read authenticator settings.", 503);
  const factor = data.totp.find((row) => row.status === "verified");
  return { factorId: factor?.id ?? null };
}
export async function enrollMfa(session: NonNullable<Awaited<ReturnType<typeof adminSession>>>) {
  const { data: existing, error: listError } = await session.client.auth.mfa.listFactors();
  if (listError) throw new InputError("Unable to read authenticator settings.", 503);
  const verified = existing.totp.find((row) => row.status === "verified");
  if (verified) return { factorId: verified.id, secret: null };
  if (!(await consumeAttempt("enrollment", session.token.access_token.slice(-64), 5, 300)))
    throw new InputError("Try authenticator setup again later.", 429);
  const { data, error } = await session.client.auth.mfa.enroll({
    factorType: "totp",
    issuer: "K4os",
    friendlyName: "K4os " + crypto.randomUUID().slice(0, 8),
  });
  if (error) throw new InputError("Authenticator setup failed. Try again.", 400);
  return { factorId: data.id, secret: data.totp.secret };
}
export async function verifyMfa(
  session: NonNullable<Awaited<ReturnType<typeof adminSession>>>,
  payload: unknown,
) {
  const input = z
    .object({ factorId: z.uuid(), code: z.string().regex(/^\d{6}$/) })
    .strict()
    .safeParse(payload);
  if (!input.success) throw new InputError("Enter a six-digit authenticator code.", 400);
  if (!(await consumeAttempt("mfa", session.token.access_token.slice(-64), 8, 300)))
    throw new InputError("Try authenticator verification again later.", 429);
  const { data, error } = await session.client.auth.mfa.challengeAndVerify(input.data);
  if (error) throw new InputError("Authenticator code could not be verified.", 401);
  const verified = await session.client.rpc("is_admin");
  if (!verified.data) throw new InputError("Authenticator code could not be verified.", 401);
  await writeSession({ ...data, expires_at: Math.floor(Date.now() / 1000) + data.expires_in });
}
export async function logout(session: NonNullable<Awaited<ReturnType<typeof adminSession>>>) {
  const { error } = await serviceClient().auth.admin.signOut(session.token.access_token, "global");
  if (error) throw new InputError("Unable to revoke all sessions. Try again.", 503);
  await clearSession();
}
