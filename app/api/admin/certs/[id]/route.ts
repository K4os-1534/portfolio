import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  const body = await request.json();
  const cert = await db.certificate.update({
    where: { id },
    data: {
      ...body,
      dateEarned: body.dateEarned ? new Date(body.dateEarned) : undefined,
      ctfCategories: body.ctfCategories ?? [],
    },
  });
  return NextResponse.json(cert);
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await params;
  await db.certificate.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
