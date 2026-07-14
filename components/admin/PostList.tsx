"use client";

import { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Globe, EyeOff, FileText } from "lucide-react";
import ConfirmModal from "./ConfirmModal";
import useSWR, { mutate } from "swr";

interface Post {
  id: string;
  title: string;
  slug: string;
  status: string;
  type: string;
  tags: string[];
  publishedAt: string | null;
  createdAt: string;
}

const fetcher = (url: string) => fetch(url).then((r) => r.json());

const DIFFICULTY_COLOR: Record<string, string> = {
  Easy: "text-green-400",
  Medium: "text-yellow-400",
  Hard: "text-orange-400",
  Insane: "text-red-400",
};

export default function PostList({ type }: { type: "blog" | "writeup" }) {
  const key = `/api/admin/posts?type=${type}`;
  const { data: posts, isLoading } = useSWR<Post[]>(key, fetcher);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);

  const handleToggleStatus = async (post: Post) => {
    const newStatus = post.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/admin/posts/${post.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...post, status: newStatus }),
    });
    if (res.ok) {
      toast.success(newStatus === "published" ? "Post published" : "Moved to draft");
      mutate(key);
    } else {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const res = await fetch(`/api/admin/posts/${deleteTarget.id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Post deleted");
      mutate(key);
    } else {
      toast.error("Delete failed");
    }
    setDeleteTarget(null);
  };

  const editPath = type === "blog" ? "/admin/blog" : "/admin/writeups";
  const published = posts?.filter((p) => p.status === "published").length ?? 0;
  const drafts = posts?.filter((p) => p.status === "draft").length ?? 0;

  return (
    <div>
      <ConfirmModal
        isOpen={!!deleteTarget}
        title="Delete post?"
        message={`"${deleteTarget?.title}" will be permanently deleted. This cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-mono text-xl font-bold text-[#EEEEEE]">
            {type === "blog" ? "Blog Posts" : "Writeups"}
          </h1>
          {posts && (
            <p className="font-mono text-xs text-[#DDDDDD]/40 mt-1">
              {published} published · {drafts} draft{drafts !== 1 ? "s" : ""}
            </p>
          )}
        </div>
        <Link
          href={`${editPath}/new`}
          className="flex items-center gap-2 px-4 py-2 rounded font-mono text-sm text-white bg-[#CB2957] hover:bg-[#CB2957]/80 transition-all"
        >
          <Plus size={14} /> New {type === "blog" ? "Post" : "Writeup"}
        </Link>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-14 rounded bg-[#0d0d0d] animate-pulse" />
          ))}
        </div>
      )}

      {!isLoading && posts?.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-[#1a1a1a] rounded-lg">
          <FileText size={32} className="text-[#DDDDDD]/20 mb-3" />
          <p className="font-mono text-sm text-[#DDDDDD]/40">No {type === "blog" ? "posts" : "writeups"} yet</p>
          <Link href={`${editPath}/new`} className="mt-3 font-mono text-xs text-[#CB2957] hover:underline">
            Create your first {type === "blog" ? "post" : "writeup"} →
          </Link>
        </div>
      )}

      {!isLoading && posts && posts.length > 0 && (
        <div className="border border-[#1a1a1a] rounded-lg overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-[#0a0a0a] border-b border-[#1a1a1a]">
                <th className="text-left px-4 py-3 font-mono text-xs text-[#DDDDDD]/40">Title</th>
                <th className="text-left px-4 py-3 font-mono text-xs text-[#DDDDDD]/40 hidden sm:table-cell">Status</th>
                <th className="text-left px-4 py-3 font-mono text-xs text-[#DDDDDD]/40 hidden md:table-cell">Date</th>
                <th className="text-left px-4 py-3 font-mono text-xs text-[#DDDDDD]/40 hidden lg:table-cell">Tags</th>
                <th className="text-right px-4 py-3 font-mono text-xs text-[#DDDDDD]/40">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a1a1a]">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-[#0d0d0d] transition-colors">
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm text-[#EEEEEE]">{post.title}</span>
                    <span className="font-mono text-xs text-[#DDDDDD]/30 block">{post.slug}</span>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-xs ${
                      post.status === "published"
                        ? "bg-green-500/10 text-green-400"
                        : "bg-[#1a1a1a] text-[#DDDDDD]/50"
                    }`}>
                      {post.status === "published" ? <Globe size={10} /> : <EyeOff size={10} />}
                      {post.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <span className="font-mono text-xs text-[#DDDDDD]/50">
                      {new Date(post.publishedAt ?? post.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {post.tags.slice(0, 3).map((tag) => (
                        <span key={tag} className="px-1.5 py-0.5 rounded bg-[#1a1a1a] font-mono text-xs text-[#DDDDDD]/50">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button
                        onClick={() => handleToggleStatus(post)}
                        title={post.status === "published" ? "Move to draft" : "Publish"}
                        className="p-1.5 rounded text-[#DDDDDD]/40 hover:text-[#EEEEEE] hover:bg-[#1a1a1a] transition-all"
                      >
                        {post.status === "published" ? <EyeOff size={14} /> : <Globe size={14} />}
                      </button>
                      <Link
                        href={`${editPath}/${post.id}/edit`}
                        className="p-1.5 rounded text-[#DDDDDD]/40 hover:text-[#EEEEEE] hover:bg-[#1a1a1a] transition-all"
                      >
                        <Pencil size={14} />
                      </Link>
                      <button
                        onClick={() => setDeleteTarget(post)}
                        className="p-1.5 rounded text-[#DDDDDD]/40 hover:text-red-400 hover:bg-red-500/10 transition-all"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
