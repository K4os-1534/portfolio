import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import PostList from "@/components/admin/PostList";

export default async function AdminWriteupsPage() {
  const session = await auth();
  if (!session) redirect("/admin/login");
  return <PostList type="writeup" />;
}
