import { NextResponse } from "next/server";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { getCurrentMember } from "@/lib/auth";

export async function GET() {
  const currentMember = await getCurrentMember();
  if (!currentMember) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const list = await db
    .select()
    .from(payments)
    .where(eq(payments.memberId, currentMember.id))
    .orderBy(desc(payments.datePaiement));

  return NextResponse.json({ payments: list });
}
