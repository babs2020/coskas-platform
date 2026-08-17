import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { members, sections } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { hashPassword, setSessionCookie } from "@/lib/auth";

const registerSchema = z.object({
  prenom: z.string().min(2, "Prénom requis"),
  nom: z.string().min(2, "Nom requis"),
  dateNaissance: z.string().min(4, "Date de naissance requise"),
  lieuNaissance: z.string().min(2, "Lieu de naissance requis"),
  sexe: z.enum(["M", "F"]),
  profession: z.string().optional(),
  adresse: z.string().min(3, "Adresse requise"),
  telephone: z.string().min(8, "Téléphone invalide"),
  email: z.string().email().optional().or(z.literal("")),
  fonctionDansSection: z.string().optional(),
  sectionId: z.coerce.number().int().positive("Veuillez sélectionner votre section"),
  password: z.string().min(6, "Le mot de passe doit contenir au moins 6 caractères"),
});

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Données invalides" },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const section = await db.query.sections.findFirst({ where: eq(sections.id, data.sectionId) });
  if (!section) {
    return NextResponse.json({ error: "Section introuvable" }, { status: 400 });
  }

  const existing = await db
    .select()
    .from(members)
    .where(
      data.email
        ? or(eq(members.telephone, data.telephone), eq(members.email, data.email))
        : eq(members.telephone, data.telephone)
    );
  if (existing.length > 0) {
    return NextResponse.json(
      { error: "Un compte existe déjà avec ce téléphone ou cet email" },
      { status: 409 }
    );
  }

  const passwordHash = await hashPassword(data.password);

  const [newMember] = await db
    .insert(members)
    .values({
      prenom: data.prenom,
      nom: data.nom,
      dateNaissance: data.dateNaissance,
      lieuNaissance: data.lieuNaissance,
      sexe: data.sexe,
      profession: data.profession || null,
      adresse: data.adresse,
      telephone: data.telephone,
      email: data.email || null,
      fonctionDansSection: data.fonctionDansSection || null,
      sectionId: data.sectionId,
      passwordHash,
      role: "MEMBRE",
      statut: "Inactif", // devient "Actif" après paiement de la cotisation
    })
    .returning();

  await setSessionCookie({
    memberId: newMember.id,
    role: newMember.role,
    sectionId: newMember.sectionId,
  });

  return NextResponse.json({ member: { id: newMember.id, prenom: newMember.prenom, nom: newMember.nom } });
}
