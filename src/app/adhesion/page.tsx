import { redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentMember } from "@/lib/auth";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { SIMULATION_MODE } from "@/lib/payments";
import { Card, Badge, GoldButton } from "@/components/ui";
import PaymentForm from "./PaymentForm";

export default async function AdhesionPage() {
  const member = await getCurrentMember();
  if (!member) redirect("/connexion");

  const currentYear = new Date().getFullYear();
  const paidThisYear = await db.query.payments.findFirst({
    where: and(eq(payments.memberId, member.id), eq(payments.anneeCotisation, currentYear), eq(payments.statut, "Valide")),
  });

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--coskas-green-900)" }}>
        Adhésion & Cotisation {currentYear}
      </h1>
      <p className="text-sm text-gray-500 mb-8">
        Section :{" "}
        <span className="font-medium text-gray-700">{member.section?.nom ?? "—"}</span>
      </p>

      {paidThisYear ? (
        <Card className="p-8 text-center">
          <Badge tone="green">Cotisation à jour</Badge>
          <h2 className="text-xl font-bold mt-4 mb-1" style={{ color: "var(--coskas-green-900)" }}>
            Vous êtes en règle pour {currentYear}
          </h2>
          <p className="text-gray-600 mb-6">
            Reçu <span className="font-mono">{paidThisYear.numeroRecu}</span> — payé le{" "}
            {new Date(paidThisYear.datePaiement).toLocaleDateString("fr-FR")}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href={`/adhesion/recu/${paidThisYear.id}`}>
              <GoldButton>Voir mon reçu</GoldButton>
            </Link>
            <Link href="/carte-membre" className="px-4 py-2.5 rounded-lg text-sm font-semibold border" style={{ borderColor: "var(--coskas-green-700)", color: "var(--coskas-green-700)" }}>
              Voir ma carte de membre
            </Link>
          </div>
        </Card>
      ) : (
        <PaymentForm simulationMode={SIMULATION_MODE} />
      )}
    </div>
  );
}
