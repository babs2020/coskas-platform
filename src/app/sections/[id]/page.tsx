import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/db";
import { sections, members } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { getAncestorChain, getSectionTree, getDescendantSectionIds } from "@/lib/sections";
import { getCurrentMember, ADMIN_ROLES, ROLE_LABELS } from "@/lib/auth";
import { Card, Badge, StatCard } from "@/components/ui";
import SectionTree from "@/components/SectionTree";

const NIVEAU_LABEL: Record<string, string> = {
  Communal: "Communal",
  Departemental: "Départemental",
  Regional: "Régional",
  National: "National",
  International: "International",
};

export default async function SectionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sectionId = Number(id);
  if (Number.isNaN(sectionId)) notFound();

  const section = await db.query.sections.findFirst({ where: eq(sections.id, sectionId) });
  if (!section) notFound();

  const [ancestors, fullTree, currentMember] = await Promise.all([
    getAncestorChain(sectionId),
    getSectionTree(),
    getCurrentMember(),
  ]);

  const descendantIds = await getDescendantSectionIds(sectionId);

  // Trouve le sous-arbre correspondant à cette section dans l'arbre complet
  function findNode(nodes: typeof fullTree, targetId: number): (typeof fullTree)[number] | null {
    for (const n of nodes) {
      if (n.id === targetId) return n;
      const found = findNode(n.children, targetId);
      if (found) return found;
    }
    return null;
  }
  const node = findNode(fullTree, sectionId);

  const canManage =
    currentMember &&
    ADMIN_ROLES.includes(currentMember.role) &&
    (currentMember.role === "SUPER_ADMINISTRATEUR" ||
      currentMember.role === "ADMINISTRATEUR_NATIONAL" ||
      (await getDescendantSectionIds(currentMember.sectionId)).includes(sectionId));

  let sectionMembers: (typeof members.$inferSelect)[] = [];
  if (canManage) {
    sectionMembers = await db.select().from(members).where(inArray(members.sectionId, descendantIds));
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      <nav className="text-xs text-gray-400 mb-4 flex flex-wrap gap-1">
        <Link href="/sections" className="hover:underline">
          Sections
        </Link>
        {[...ancestors].reverse().map((a) => (
          <span key={a.id} className="flex items-center gap-1">
            <span>/</span>
            <Link href={`/sections/${a.id}`} className="hover:underline">
              {a.nom}
            </Link>
          </span>
        ))}
        <span>/</span>
        <span className="text-gray-600">{section.nom}</span>
      </nav>

      <div className="flex items-center gap-3 mb-1">
        <h1 className="text-2xl font-bold" style={{ color: "var(--coskas-green-900)" }}>
          {section.nom}
        </h1>
        <Badge tone={section.statut === "Active" ? "green" : "gold"}>{section.statut}</Badge>
      </div>
      <p className="text-sm text-gray-500 mb-8">
        Niveau {NIVEAU_LABEL[section.niveau]}
        {section.communeVille ? ` · ${section.communeVille}` : ""}
        {section.departement ? ` · ${section.departement}` : ""}
        {section.region ? ` · ${section.region}` : ""}
        {section.pays ? ` · ${section.pays}` : ""}
      </p>

      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <StatCard label="Membres (section + rattachées)" value={node?.memberCount !== undefined ? countAll(node) : "—"} />
        <StatCard label="Sous-sections directes" value={node?.children.length ?? 0} />
        <StatCard label="Date de création" value={new Date(section.dateCreation).toLocaleDateString("fr-FR")} />
      </div>

      {node && node.children.length > 0 && (
        <Card className="p-6 mb-8">
          <h2 className="font-semibold mb-4 text-gray-800">Sections rattachées</h2>
          <SectionTree nodes={node.children} />
        </Card>
      )}

      {canManage && (
        <Card className="p-6">
          <h2 className="font-semibold mb-4 text-gray-800">Membres ({sectionMembers.length})</h2>
          {sectionMembers.length === 0 ? (
            <p className="text-sm text-gray-400">Aucun membre pour l'instant.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-400 text-xs uppercase border-b">
                    <th className="py-2 pr-4">Nom</th>
                    <th className="py-2 pr-4">Téléphone</th>
                    <th className="py-2 pr-4">Rôle</th>
                    <th className="py-2 pr-4">Statut</th>
                    <th className="py-2">Adhésion</th>
                  </tr>
                </thead>
                <tbody>
                  {sectionMembers.map((m) => (
                    <tr key={m.id} className="border-b last:border-0" style={{ borderColor: "#f3f3ee" }}>
                      <td className="py-2 pr-4 font-medium">
                        {m.prenom} {m.nom}
                      </td>
                      <td className="py-2 pr-4 text-gray-500">{m.telephone}</td>
                      <td className="py-2 pr-4 text-gray-500">{ROLE_LABELS[m.role]}</td>
                      <td className="py-2 pr-4">
                        <Badge tone={m.statut === "Actif" ? "green" : "red"}>{m.statut}</Badge>
                      </td>
                      <td className="py-2 text-gray-500">{new Date(m.dateAdhesion).toLocaleDateString("fr-FR")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}

function countAll(node: { memberCount?: number; children: any[] }): number {
  return (node.memberCount ?? 0) + node.children.reduce((sum, c) => sum + countAll(c), 0);
}
