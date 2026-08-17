import { db } from "@/db";
import { sections, members } from "@/db/schema";
import { eq, sql, inArray } from "drizzle-orm";

export type SectionNode = typeof sections.$inferSelect & {
  children: SectionNode[];
  memberCount?: number;
};

/** Construit l'arbre hiérarchique complet des sections
 *  (Communal → Départemental → Régional → National → International). */
export async function getSectionTree(): Promise<SectionNode[]> {
  const all = await db.select().from(sections);

  const counts = await db
    .select({ sectionId: members.sectionId, count: sql<number>`count(*)::int` })
    .from(members)
    .groupBy(members.sectionId);
  const countMap = new Map(counts.map((c) => [c.sectionId, c.count]));

  const byId = new Map<number, SectionNode>();
  all.forEach((s) => byId.set(s.id, { ...s, children: [], memberCount: countMap.get(s.id) ?? 0 }));

  const roots: SectionNode[] = [];
  byId.forEach((node) => {
    if (node.sectionParenteId && byId.has(node.sectionParenteId)) {
      byId.get(node.sectionParenteId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortTree = (nodes: SectionNode[]) => {
    nodes.sort((a, b) => a.nom.localeCompare(b.nom));
    nodes.forEach((n) => sortTree(n.children));
  };
  sortTree(roots);

  return roots;
}

/** Retourne toutes les sections descendantes (y compris elle-même) d'une section donnée. */
export async function getDescendantSectionIds(sectionId: number): Promise<number[]> {
  const all = await db.select({ id: sections.id, parentId: sections.sectionParenteId }).from(sections);
  const childrenMap = new Map<number, number[]>();
  all.forEach((s) => {
    if (s.parentId != null) {
      if (!childrenMap.has(s.parentId)) childrenMap.set(s.parentId, []);
      childrenMap.get(s.parentId)!.push(s.id);
    }
  });

  const result: number[] = [sectionId];
  const stack = [sectionId];
  while (stack.length) {
    const current = stack.pop()!;
    const kids = childrenMap.get(current) ?? [];
    for (const kid of kids) {
      result.push(kid);
      stack.push(kid);
    }
  }
  return result;
}

/** Retourne la chaîne des ancêtres (du parent direct jusqu'à la racine). */
export async function getAncestorChain(sectionId: number) {
  const all = await db.select().from(sections);
  const byId = new Map(all.map((s) => [s.id, s]));
  const chain = [];
  let current = byId.get(sectionId);
  while (current?.sectionParenteId) {
    const parent = byId.get(current.sectionParenteId);
    if (!parent) break;
    chain.push(parent);
    current = parent;
  }
  return chain;
}

export async function getCommunalSections() {
  return db.select().from(sections).where(eq(sections.niveau, "Communal"));
}

export async function getSectionStats(sectionIds: number[]) {
  if (sectionIds.length === 0) return { totalMembres: 0, totalCotisations: 0, membresActifs: 0 };

  const [memberStats] = await db
    .select({
      total: sql<number>`count(*)::int`,
      actifs: sql<number>`count(*) filter (where ${members.statut} = 'Actif')::int`,
    })
    .from(members)
    .where(inArray(members.sectionId, sectionIds));

  return {
    totalMembres: memberStats?.total ?? 0,
    membresActifs: memberStats?.actifs ?? 0,
  };
}
