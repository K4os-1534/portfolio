import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET() {
  try {
    const { db } = await import("@/lib/db");
    const config = await db.siteConfig.findUnique({
      where: { key: "currently_studying" },
    });
    return NextResponse.json({ value: config?.value ?? null });
  } catch {
    return NextResponse.json({ value: null });
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { value } = await request.json();

  try {
    const { db } = await import("@/lib/db");
    await db.siteConfig.upsert({
      where: { key: "currently_studying" },
      update: { value },
      create: { key: "currently_studying", value },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
