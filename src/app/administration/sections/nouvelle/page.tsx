import { redirect } from "next/navigation";
import { getCurrentMember, ADMIN_ROLES } from "@/lib/auth";
import { getSectionTree } from "@/lib/sections";
import NewSectionForm from "./NewSectionForm";

export default async function NouvelleSectionPage() {
  const member = await getCurrentMember();
  if (!member) redirect("/connexion");
  if (!ADMIN_ROLES.includes(member.role)) redirect("/tableau-de-bord");

  const tree = await getSectionTree();

  function flatten(nodes: Awaited<ReturnType<typeof getSectionTree>>, depth = 0): { id: number; label: string }[] {
    return nodes.flatMap((n) => [
      { id: n.id, label: `${"— ".repeat(depth)}${n.nom} (${n.niveau})` },
      ...flatten(n.children, depth + 1),
    ]);
  }

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--coskas-green-900)" }}>
        Créer une nouvelle section
      </h1>
      <p className="text-sm text-gray-500 mb-8">
        Réservé aux administrateurs. Création directe (le workflow de validation multi-niveaux du
        cahier des charges n'est pas encore implémenté dans cette version MVP).
      </p>
      <NewSectionForm parentOptions={flatten(tree)} />
    </div>
  );
}
