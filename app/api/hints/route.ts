import { NextRequest, NextResponse } from "next/server";

// Hints are served via API to prevent view-source cheating
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const machineId = searchParams.get("machineId");
  const tier = parseInt(searchParams.get("tier") ?? "0");

  if (!machineId || !tier) {
    return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
  }

  try {
    const { db } = await import("@/lib/db");

    const hint = await db.hint.findFirst({
      where: { machineId, tier },
    });

    if (!hint) {
      return NextResponse.json({ error: "Hint not found" }, { status: 404 });
    }

    return NextResponse.json({ content: hint.content });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
