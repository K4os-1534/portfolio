import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const SINGLETON_ID = "singleton";

async function getOrCreateSettings() {
  return db.siteSettings.upsert({
    where: { id: SINGLETON_ID },
    update: {},
    create: {
      id: SINGLETON_ID,
      openToWork: true,
      currentlyStudying: null,
      footerTagline: "// Breaking things systematically.",
    },
  });
}

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const settings = await getOrCreateSettings();
  return NextResponse.json(settings);
}

export async function PUT(request: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const settings = await db.siteSettings.upsert({
    where: { id: SINGLETON_ID },
    update: body,
    create: { id: SINGLETON_ID, ...body },
  });
  return NextResponse.json(settings);
}
