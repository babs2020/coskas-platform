import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { members } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentMember, ADMIN_ROLES } from "@/lib/auth";
import { getDescendantSectionIds } from "@/lib/sections";
import { inArray } from "drizzle-orm";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const currentMember = await getCurrentMember();
  if (!currentMember || !ADMIN_ROLES.includes(currentMember.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }
  const { id } = await params;
  const sectionId = Number(id);

  const sectionIds = await getDescendantSectionIds(sectionId);
  const list = await db
    .select({
      id: members.id,
      prenom: members.prenom,
      nom: members.nom,
      telephone: members.telephone,
      email: members.email,
      statut: members.statut,
      dateAdhesion: members.dateAdhesion,
      role: members.role,
      sectionId: members.sectionId,
      fonctionDansSection: members.fonctionDansSection,
    })
    .from(members)
    .where(inArray(members.sectionId, sectionIds));

  return NextResponse.json({ members: list });
}
