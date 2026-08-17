import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentMember } from "@/lib/auth";
import { db } from "@/db";
import { members } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  const member = await getCurrentMember();
  if (!member) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  const { passwordHash, ...safe } = member;
  return NextResponse.json({ member: safe });
}

const updateSchema = z.object({
  profession: z.string().optional(),
  adresse: z.string().min(3).optional(),
  telephone: z.string().min(8).optional(),
  email: z.string().email().optional().or(z.literal("")),
  fonctionDansSection: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  const member = await getCurrentMember();
  if (!member) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const body = await req.json();
  const parsed = updateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const data = { ...parsed.data };
  if (data.email === "") data.email = undefined;

  const [updated] = await db.update(members).set(data).where(eq(members.id, member.id)).returning();
  const { passwordHash, ...safe } = updated;
  return NextResponse.json({ member: safe });
}
