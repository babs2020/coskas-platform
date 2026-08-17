import { db } from "@/db";
import { members, payments, sections } from "@/db/schema";
import { sql, inArray } from "drizzle-orm";
import { getDescendantSectionIds } from "@/lib/sections";

export async function getDashboardStats(currentMember: { id: number; role: string; sectionId: number }) {
  let sectionIds: number[];

  if (["ADMINISTRATEUR_NATIONAL", "SUPER_ADMINISTRATEUR"].includes(currentMember.role)) {
    const all = await db.select({ id: sections.id }).from(sections);
    sectionIds = all.map((s) => s.id);
  } else if (currentMember.role === "MEMBRE") {
    sectionIds = [currentMember.sectionId];
  } else {
    sectionIds = await getDescendantSectionIds(currentMember.sectionId);
  }

  const [memberStats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      actifs: sql<number>`count(*) filter (where ${members.statut} = 'Actif')::int`,
    })
    .from(members)
    .where(inArray(members.sectionId, sectionIds));

  const memberIdsInScope = await db.select({ id: members.id }).from(members).where(inArray(members.sectionId, sectionIds));
  const memberIds = memberIdsInScope.map((m) => m.id);

  let totalCotisations = 0;
  let nbPaiementsValides = 0;
  if (memberIds.length > 0) {
    const [paymentStats] = await db
      .select({
        total: sql<number>`coalesce(sum(${payments.montant}) filter (where ${payments.statut} = 'Valide'), 0)::float`,
        count: sql<number>`count(*) filter (where ${payments.statut} = 'Valide')::int`,
      })
      .from(payments)
      .where(inArray(payments.memberId, memberIds));
    totalCotisations = paymentStats?.total ?? 0;
    nbPaiementsValides = paymentStats?.count ?? 0;
  }

  const sectionCount = await db.select({ count: sql<number>`count(*)::int` }).from(sections).where(inArray(sections.id, sectionIds));

  const totalMembres = memberStats?.total ?? 0;
  const membresActifs = memberStats?.actifs ?? 0;

  return {
    totalMembres,
    membresActifs,
    tauxAdhesion: totalMembres > 0 ? Math.round((membresActifs / totalMembres) * 100) : 0,
    totalCotisations,
    nbPaiementsValides,
    nombreSections: sectionCount[0]?.count ?? 0,
  };
}

export async function getRecentMembers(sectionIds: number[], limit = 5) {
  return db
    .select()
    .from(members)
    .where(inArray(members.sectionId, sectionIds))
    .orderBy(sql`${members.createdAt} desc`)
    .limit(limit);
}
