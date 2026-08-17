import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember, ROLE_LABELS } from "@/lib/auth";
import { Card, Badge } from "@/components/ui";
import ProfileForm from "./ProfileForm";

export default async function ProfilPage() {
  const member = await getCurrentMember();
  if (!member) redirect("/connexion");

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: "var(--coskas-green-900)" }}>
            {member.prenom} {member.nom}
          </h1>
          <p className="text-sm text-gray-500">
            {ROLE_LABELS[member.role]} · {member.section?.nom ?? "—"}
          </p>
        </div>
        <div className="flex gap-2">
          <Badge tone={member.statut === "Actif" ? "green" : "red"}>{member.statut}</Badge>
          <Link href="/carte-membre" className="text-sm font-semibold px-3 py-1.5 rounded-lg border" style={{ borderColor: "var(--coskas-gold-500)", color: "var(--coskas-gold-600)" }}>
            Ma carte de membre
          </Link>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <Card className="p-6 sm:col-span-2">
          <h2 className="font-semibold mb-4 text-gray-800">Informations personnelles</h2>
          <ProfileForm
            initial={{
              profession: member.profession,
              adresse: member.adresse,
              telephone: member.telephone,
              email: member.email,
              fonctionDansSection: member.fonctionDansSection,
            }}
          />
        </Card>

        <Card className="p-6">
          <h2 className="font-semibold mb-4 text-gray-800">Détails d'adhésion</h2>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-gray-400 text-xs">Date de naissance</dt>
              <dd className="font-medium">{new Date(member.dateNaissance).toLocaleDateString("fr-FR")}</dd>
            </div>
            <div>
              <dt className="text-gray-400 text-xs">Lieu de naissance</dt>
              <dd className="font-medium">{member.lieuNaissance}</dd>
            </div>
            <div>
              <dt className="text-gray-400 text-xs">Date d'adhésion</dt>
              <dd className="font-medium">{new Date(member.dateAdhesion).toLocaleDateString("fr-FR")}</dd>
            </div>
            <div>
              <dt className="text-gray-400 text-xs">Numéro de reçu</dt>
              <dd className="font-medium font-mono">{member.numeroRecu || "—"}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}
