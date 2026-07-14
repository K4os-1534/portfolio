import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

function hashFlag(flag: string): string {
  return crypto.createHash("sha256").update(flag.trim().toLowerCase()).digest("hex");
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { machineId, flag, username = "anonymous" } = body;

    if (!machineId || !flag) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    const { db } = await import("@/lib/db");

    const machine = await db.machine.findUnique({
      where: { id: machineId },
      select: { rootFlag: true, userFlag: true },
    });

    if (!machine) {
      return NextResponse.json({ error: "Machine not found" }, { status: 404 });
    }

    const hashedInput = hashFlag(flag);
    const isRoot = hashedInput === machine.rootFlag;
    const isUser = hashedInput === machine.userFlag;

    if (isRoot || isUser) {
      // Record solve only for root flag
      if (isRoot) {
        const existing = await db.solve.findFirst({
          where: { machineId, username },
        });

        if (!existing) {
          await db.solve.create({
            data: {
              machineId,
              username,
              solveTimeMs: 0, // Client should send actual time
            },
          });
        }
      }

      return NextResponse.json({
        correct: true,
        type: isRoot ? "root" : "user",
      });
    }

    return NextResponse.json({ correct: false });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
