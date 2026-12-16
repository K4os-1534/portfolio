import { NextResponse } from "next/server";
import { z } from "zod";
import { adminArea } from "@/lib/admin/config";
import { adminSession } from "@/lib/admin/session";
import { beginMfa, enrollMfa, login, logout, verifyMfa } from "@/lib/admin/auth";
import { invalidatePublic, mutateContent } from "@/lib/admin/content";
import { InputError, jsonBody, requireOrigin } from "@/lib/admin/request";
import { upload } from "@/lib/admin/uploads";
import { backup } from "@/lib/admin/backup";

const headers = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };
const reply = (value: unknown, status = 200) => NextResponse.json(value, { status, headers });
const validOperation = z.enum([
  "login",
  "mfa-status",
  "mfa-enroll",
  "mfa-verify",
  "logout",
  "save",
  "delete",
  "reorder",
  "reorder-writeups",
  "hide-samples",
  "upload",
  "publish-cv",
  "backup",
  "relationships",
]);
export async function POST(request: Request, { params }: RouteContext<"/api/admin/[operation]">) {
  const operation = validOperation.safeParse((await params).operation);
  if (!adminArea() || !operation.success) return reply({ error: "Not found." }, 404);
  try {
    requireOrigin(request);
    const job = operation.data;
    if (job === "login") {
      await login(await jsonBody(request));
      return reply({ ok: true });
    }
    const session = await adminSession();
    if (!session) return reply({ error: "Sign in again." }, 401);
    if (job === "mfa-status") return reply(await beginMfa(session));
    if (job === "mfa-enroll" && !session.elevated) return reply(await enrollMfa(session));
    if (job === "mfa-verify" && !session.elevated) {
      await verifyMfa(session, await jsonBody(request));
      return reply({ ok: true });
    }
    if (job === "logout") {
      await logout(session);
      return reply({ ok: true });
    }
    if (!session.elevated) return reply({ error: "Complete authenticator verification." }, 403);
    const { client } = session;
    if (job === "save" || job === "delete")
      return reply(await mutateContent(client, job, await jsonBody(request)));
    if (job === "upload") return reply(await upload(client, request));
    if (job === "publish-cv") {
      const input = z
        .object({ id: z.guid() })
        .strict()
        .safeParse(await jsonBody(request));
      if (!input.success) throw new InputError("Choose a CV version.");
      const { error } = await client.rpc("publish_cv", { version: input.data.id });
      if (error) throw new InputError("That CV version could not be published.");
      invalidatePublic();
      return reply({ ok: true });
    }
    if (job === "hide-samples") {
      if (
        !z
          .object({})
          .strict()
          .safeParse(await jsonBody(request)).success
      )
        throw new InputError("Invalid sample action.");
      const { data, error } = await client.rpc("hide_sample_content");
      if (error) throw new InputError("Sample content could not be hidden.", 503);
      invalidatePublic();
      return reply({ count: data });
    }
    if (job === "reorder-writeups") {
      const input = z
        .object({
          order: z
            .array(z.object({ id: z.guid(), updatedAt: z.iso.datetime({ offset: true }) }).strict())
            .min(1)
            .max(1000),
        })
        .strict()
        .safeParse(await jsonBody(request));
      if (!input.success) throw new InputError("Invalid writeup order.");
      const { data, error } = await client.rpc("reorder_writeups", {
        ordered: input.data.order.map(({ id }) => id),
        versions: input.data.order.map(({ updatedAt }) => updatedAt),
      });
      if (error?.code === "40001")
        throw new InputError("The writeup list changed. Reload before reordering.", 409);
      if (error || !data) throw new InputError("The writeup order could not be saved.");
      invalidatePublic();
      return reply({ rows: data });
    }
    if (job === "reorder") {
      const input = z
        .object({ ids: z.array(z.guid()).min(1).max(1000) })
        .strict()
        .safeParse(await jsonBody(request));
      if (!input.success) throw new InputError("Invalid certificate order.");
      const { error } = await client.rpc("reorder_certificates", { ordered: input.data.ids });
      if (error) throw new InputError("Certificate order could not be saved.");
      invalidatePublic();
      return reply({ ok: true });
    }
    if (job === "relationships") {
      const input = z
        .object({
          id: z.guid(),
          tools: z.array(z.guid()).max(32),
          cards: z.array(z.guid()).max(32),
        })
        .strict()
        .safeParse(await jsonBody(request));
      if (!input.success) throw new InputError("Invalid campaign links.");
      const { error } = await client.rpc("replace_campaign_links", {
        campaign: input.data.id,
        tools: input.data.tools,
        cards: input.data.cards,
      });
      if (error) throw new InputError("Campaign links could not be saved.");
      invalidatePublic();
      return reply({ ok: true });
    }
    if (job === "backup") {
      return new Response(await backup(client), {
        headers: {
          ...headers,
          "Content-Type": "application/zip",
          "Content-Disposition": 'attachment; filename="K4os-portfolio-backup.zip"',
        },
      });
    }
    return reply({ error: "Unsupported operation." }, 400);
  } catch (error) {
    if (error instanceof InputError) return reply({ error: error.message }, error.status);
    return reply({ error: "The request could not be completed. Try again later." }, 503);
  }
}
