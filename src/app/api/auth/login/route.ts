import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { members } from "@/db/schema";
import { or, eq } from "drizzle-orm";
import { verifyPassword, setSessionCookie } from "@/lib/auth";

const loginSchema = z.object({
  identifiant: z.string().min(3, "Email ou téléphone requis"),
  password: z.string().min(1, "Mot de passe requis"),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Identifiants invalides" }, { status: 400 });
  }
  const { identifiant, password } = parsed.data;

  const member = await db.query.members.findFirst({
    where: or(eq(members.email, identifiant), eq(members.telephone, identifiant)),
  });

  if (!member) {
    return NextResponse.json({ error: "Identifiants incorrects" }, { status: 401 });
  }

  const valid = await verifyPassword(password, member.passwordHash);
  if (!valid) {
    return NextResponse.json({ error: "Identifiants incorrects" }, { status: 401 });
  }

  await setSessionCookie({
    memberId: member.id,
    role: member.role,
    sectionId: member.sectionId,
  });

  return NextResponse.json({ ok: true });
}
