import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug");
  const excludeId = searchParams.get("excludeId");

  if (!slug) return NextResponse.json({ error: "slug required" }, { status: 400 });

  const existing = await db.post.findFirst({
    where: {
      slug,
      NOT: excludeId ? { id: excludeId } : undefined,
    },
  });

  return NextResponse.json({ available: !existing });
}
