import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type"); // "blog" | "writeup" | null (all)

  const posts = await db.post.findMany({
    where: type ? { type } : undefined,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      excerpt: true,
      status: true,
      type: true,
      tags: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return NextResponse.json(posts);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const { title, slug, excerpt, content, tags, status, type, publishedAt,
    event, categories, difficulty, solved } = body;

  if (!title || !slug) {
    return NextResponse.json({ error: "Title and slug are required" }, { status: 400 });
  }

  try {
    const post = await db.post.create({
      data: {
        title,
        slug,
        excerpt,
        content: content ?? "",
        tags: tags ?? [],
        status: status ?? "draft",
        type: type ?? "blog",
        publishedAt: status === "published" ? (publishedAt ? new Date(publishedAt) : new Date()) : null,
        event,
        categories: categories ?? [],
        difficulty,
        solved,
      },
    });
    return NextResponse.json(post, { status: 201 });
  } catch (e: any) {
    if (e.code === "P2002") {
      return NextResponse.json({ error: "Slug already exists" }, { status: 409 });
    }
    throw e;
  }
}
