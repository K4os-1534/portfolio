import { NextResponse } from "next/server";
import { getStats, invalidateStatsCache } from "@/lib/stats";

export async function GET() {
  const stats = await getStats();
  return NextResponse.json(stats);
}

export async function POST() {
  invalidateStatsCache();
  const stats = await getStats();
  return NextResponse.json({ message: "Cache cleared", stats });
}
