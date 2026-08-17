import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { sections } from "@/db/schema";
import { getSectionTree } from "@/lib/sections";
import { getCurrentMember } from "@/lib/auth";
import { ADMIN_ROLES } from "@/lib/auth";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  if (searchParams.get("format") === "flat") {
    const all = await db.select().from(sections);
    return NextResponse.json({ sections: all });
  }
  const tree = await getSectionTree();
  return NextResponse.json({ tree });
}

const createSectionSchema = z.object({
  nom: z.string().min(2),
  niveau: z.enum(["Communal", "Departemental", "Regional", "National", "International"]),
  region: z.string().optional(),
  departement: z.string().optional(),
  communeVille: z.string().optional(),
  pays: z.string().optional(),
  sectionParenteId: z.coerce.number().int().positive().optional(),
});

// Création directe de section par un administrateur habilité.
// NB (MVP) : le workflow de validation multi-niveaux (départemental → régional →
// national, cf. cahier des charges 4.4) n'est pas encore implémenté ; seuls les
// rôles d'administration peuvent créer une section directement pour l'instant.
export async function POST(req: NextRequest) {
  const currentMember = await getCurrentMember();
  if (!currentMember || !ADMIN_ROLES.includes(currentMember.role)) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = createSectionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message }, { status: 400 });
  }

  const [section] = await db
    .insert(sections)
    .values({ ...parsed.data, statut: "Active" })
    .returning();

  return NextResponse.json({ section });
}
