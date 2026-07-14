import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const SINGLETON_ID = "singleton";

export async function GET() {
  try {
    const { db } = await import("@/lib/db");
    const settings = await db.siteSettings.findFirst();
    return NextResponse.json({ value: settings?.currentlyStudying ?? null });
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
    await db.siteSettings.upsert({
      where: { id: SINGLETON_ID },
      update: { currentlyStudying: value },
      create: { id: SINGLETON_ID, currentlyStudying: value },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}
