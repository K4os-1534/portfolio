import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const certs = await db.certificate.findMany({ orderBy: { dateEarned: "desc" } });
  return NextResponse.json(certs);
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await request.json();
  const cert = await db.certificate.create({
    data: {
      ...body,
      dateEarned: new Date(body.dateEarned),
      ctfCategories: body.ctfCategories ?? [],
    },
  });
  return NextResponse.json(cert, { status: 201 });
}
