import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/auth";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { Card, Badge } from "@/components/ui";

export default async function PaiementsPage() {
  const member = await getCurrentMember();
  if (!member) redirect("/connexion");

  const list = await db
    .select()
    .from(payments)
    .where(eq(payments.memberId, member.id))
    .orderBy(desc(payments.datePaiement));

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-2xl font-bold mb-8" style={{ color: "var(--coskas-green-900)" }}>
        Historique des paiements
      </h1>

      <Card className="p-6">
        {list.length === 0 ? (
          <p className="text-sm text-gray-400">Aucun paiement enregistré pour le moment.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 text-xs uppercase border-b">
                  <th className="py-2 pr-4">Date</th>
                  <th className="py-2 pr-4">Année</th>
                  <th className="py-2 pr-4">Mode</th>
                  <th className="py-2 pr-4">Montant</th>
                  <th className="py-2 pr-4">Statut</th>
                  <th className="py-2">Reçu</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p.id} className="border-b last:border-0" style={{ borderColor: "#f3f3ee" }}>
                    <td className="py-3 pr-4 text-gray-600">{new Date(p.datePaiement).toLocaleDateString("fr-FR")}</td>
                    <td className="py-3 pr-4 text-gray-600">{p.anneeCotisation}</td>
                    <td className="py-3 pr-4 text-gray-600">{p.modePaiement}</td>
                    <td className="py-3 pr-4 font-medium">{Number(p.montant).toLocaleString("fr-FR")} FCFA</td>
                    <td className="py-3 pr-4">
                      <Badge tone={p.statut === "Valide" ? "green" : p.statut === "En attente" ? "gold" : "red"}>
                        {p.statut}
                      </Badge>
                    </td>
                    <td className="py-3">
                      {p.statut === "Valide" ? (
                        <Link href={`/adhesion/recu/${p.id}`} className="font-semibold" style={{ color: "var(--coskas-green-700)" }}>
                          Voir →
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
