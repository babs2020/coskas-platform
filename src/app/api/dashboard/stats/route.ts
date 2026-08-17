import { NextResponse } from "next/server";
import { getCurrentMember } from "@/lib/auth";
import { getDashboardStats } from "@/lib/dashboard";

export async function GET() {
  const currentMember = await getCurrentMember();
  if (!currentMember) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const stats = await getDashboardStats(currentMember);
  return NextResponse.json(stats);
}
