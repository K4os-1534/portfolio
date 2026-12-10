import { connection } from "next/server";
import { sampleData } from "@/lib/content/sample-data";
import { createPortfolioClient } from "@/lib/supabase/client";
import { sampleMode, unlabel } from "@/lib/supabase/public";
import { postIsPublic, type BlogPost } from "./posts";

export async function publicPosts(): Promise<BlogPost[]> {
  await connection();
  if (sampleMode()) return sampleData.posts.filter((post) => postIsPublic(post, Date.now()));
  const db = createPortfolioClient();
  const posts: BlogPost[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db
      .from("posts")
      .select("*")
      .order("published_at", { ascending: false })
      .order("id")
      .range(offset, offset + 499);
    if (error) throw new Error("Public reports could not be loaded.");
    for (const row of data)
      if (row.published_at) {
        posts.push({
          ...row,
          title: unlabel(row.title, row.is_sample),
          published_at: row.published_at,
        });
      }
    if (data.length < 500) return posts;
  }
}
