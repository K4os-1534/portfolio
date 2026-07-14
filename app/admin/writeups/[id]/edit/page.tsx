import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import PostEditor from "@/components/admin/PostEditor";

export default async function EditWriteupPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const post = await db.post.findUnique({ where: { id, type: "writeup" } });
  if (!post) notFound();

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col -m-6 md:-m-8">
      <PostEditor
        type="writeup"
        initialPost={{
          ...post,
          publishedAt: post.publishedAt?.toISOString() ?? null,
        }}
      />
    </div>
  );
}
