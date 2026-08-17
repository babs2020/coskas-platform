import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember, ROLE_LABELS, ADMIN_ROLES } from "@/lib/auth";
import { getDashboardStats, getRecentMembers } from "@/lib/dashboard";
import { getDescendantSectionIds } from "@/lib/sections";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { Card, StatCard, Badge, GoldButton } from "@/components/ui";

export default async function TableauDeBordPage() {
  const member = await getCurrentMember();
  if (!member) redirect("/connexion");

  const isAdmin = ADMIN_ROLES.includes(member.role);
  const stats = await getDashboardStats(member);

  const currentYear = new Date().getFullYear();
  const paidThisYear = await db.query.payments.findFirst({
    where: and(eq(payments.memberId, member.id), eq(payments.anneeCotisation, currentYear), eq(payments.statut, "Valide")),
  });

  const recentMembers = isAdmin
    ? await getRecentMembers(await getDescendantSectionIds(member.sectionId), 6)
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--coskas-green-900)" }}>
            Bienvenue, {member.prenom}
          </h1>
          <p className="text-sm text-gray-500">
            {ROLE_LABELS[member.role]} · {member.section?.nom ?? "—"}
          </p>
        </div>
        {!paidThisYear && (
          <Link href="/adhesion">
            <GoldButton>Payer ma cotisation {currentYear}</GoldButton>
          </Link>
        )}
      </div>

      {!paidThisYear && (
        <div className="mb-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          Votre cotisation {currentYear} n'est pas encore réglée. Rendez-vous sur la page « Adhésion » pour
          la régulariser (Wave, Orange Money ou carte bancaire).
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          label={isAdmin ? "Membres (périmètre)" : "Statut d'adhésion"}
          value={isAdmin ? stats.totalMembres : member.statut}
          hint={isAdmin ? `${stats.membresActifs} actifs` : undefined}
        />
        {isAdmin && <StatCard label="Taux d'adhésion" value={`${stats.tauxAdhesion}%`} />}
        {isAdmin && <StatCard label="Cotisations collectées" value={`${stats.totalCotisations.toLocaleString("fr-FR")} FCFA`} hint={`${stats.nbPaiementsValides} paiements validés`} />}
        {isAdmin && <StatCard label="Sections gérées" value={stats.nombreSections} />}
        {!isAdmin && <StatCard label="Section" value={member.section?.nom ?? "—"} />}
        {!isAdmin && <StatCard label="Numéro de reçu" value={member.numeroRecu || "—"} />}
        {!isAdmin && <StatCard label="Carte de membre" value={member.carteMembreNumero || "Non générée"} />}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="p-6 lg:col-span-2">
          <h2 className="font-semibold mb-4 text-gray-800">Raccourcis</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <QuickLink href="/profil" title="Mon profil" desc="Consulter et modifier mes informations" />
            <QuickLink href="/carte-membre" title="Ma carte de membre" desc="Voir ma carte numérique" />
            <QuickLink href="/paiements" title="Historique des paiements" desc="Mes cotisations réglées" />
            <QuickLink href="/sections" title="Annuaire des sections" desc="Structure hiérarchique du COSKAS" />
          </div>
        </Card>

        {isAdmin && (
          <Card className="p-6">
            <h2 className="font-semibold mb-4 text-gray-800">Derniers adhérents</h2>
            {recentMembers.length === 0 ? (
              <p className="text-sm text-gray-400">Aucun membre pour l'instant.</p>
            ) : (
              <ul className="space-y-3">
                {recentMembers.map((m) => (
                  <li key={m.id} className="flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-700">
                      {m.prenom} {m.nom}
                    </span>
                    <Badge tone={m.statut === "Actif" ? "green" : "red"}>{m.statut}</Badge>
                  </li>
                ))}
              </ul>
            )}
            <Link href={`/sections/${member.sectionId}`} className="mt-4 inline-block text-xs font-semibold" style={{ color: "var(--coskas-green-700)" }}>
              Voir tous les membres →
            </Link>
          </Card>
        )}
      </div>
    </div>
  );
}

function QuickLink({ href, title, desc }: { href: string; title: string; desc: string }) {
  return (
    <Link
      href={href}
      className="block rounded-lg border p-4 hover:bg-[var(--coskas-green-50)] transition-colors"
      style={{ borderColor: "#e5e5e0" }}
    >
      <p className="font-medium text-gray-800">{title}</p>
      <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
    </Link>
  );
}
