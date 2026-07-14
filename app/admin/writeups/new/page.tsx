import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import PostEditor from "@/components/admin/PostEditor";

export default async function NewWriteupPage() {
  const session = await auth();
  if (!session) redirect("/admin/login");
  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col -m-6 md:-m-8">
      <PostEditor type="writeup" />
    </div>
  );
}
