import { notFound, redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import { db } from "@/db";
import { payments } from "@/db/schema";
import { eq } from "drizzle-orm";
import PrintButton from "./PrintButton";

export default async function RecuPage({
  params,
}: {
  params: Promise<{ paymentId: string }>;
}) {
  const member = await getCurrentMember();
  if (!member) redirect("/connexion");

  const { paymentId } = await params;
  const payment = await db.query.payments.findFirst({
    where: eq(payments.id, Number(paymentId)),
  });

  if (!payment || payment.memberId !== member.id) notFound();

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8 py-12 print:py-0">
      <div className="mb-6 flex justify-end print:hidden">
        <PrintButton />
      </div>

      <div
        id="recu"
        className="rounded-2xl border-4 p-8 bg-white relative overflow-hidden"
        style={{ borderColor: "var(--coskas-gold-500)" }}
      >
        <div
          className="absolute inset-0 pattern-islamic opacity-40 pointer-events-none"
        />
        <div className="relative">
          <div className="flex items-center justify-between border-b pb-4 mb-6" style={{ borderColor: "var(--coskas-gold-100)" }}>
            <div>
              <p className="font-bold text-lg" style={{ color: "var(--coskas-green-900)" }}>
                COSKAS
              </p>
              <p className="text-xs text-gray-500">Comité d'Organisation au Service de Khalifa Ababacar Sy</p>
            </div>
            <div className="text-right">
              <p className="text-xs uppercase tracking-wide text-gray-400">Reçu de cotisation</p>
              <p className="font-mono font-bold text-lg" style={{ color: "var(--coskas-red-600)" }}>
                {payment.numeroRecu}
              </p>
            </div>
          </div>

          <table className="w-full text-sm">
            <tbody>
              <Row label="Membre" value={`${member.prenom} ${member.nom}`} />
              <Row label="Section" value={member.section?.nom ?? "—"} />
              <Row label="Année de cotisation" value={String(payment.anneeCotisation)} />
              <Row
                label="Montant"
                value={`${Number(payment.montant).toLocaleString("fr-FR")} FCFA`}
              />
              <Row label="Mode de paiement" value={payment.modePaiement} />
              <Row label="Référence transaction" value={payment.referenceTransaction} />
              <Row
                label="Date de paiement"
                value={new Date(payment.datePaiement).toLocaleString("fr-FR")}
              />
              <Row label="Statut" value="Validé" />
            </tbody>
          </table>

          <div className="mt-8 pt-4 border-t text-center text-xs text-gray-400" style={{ borderColor: "var(--coskas-gold-100)" }}>
            Document généré automatiquement par la plateforme numérique COSKAS.
            <br />
            Foi, Discipline, Discrétion
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <tr className="border-b last:border-0" style={{ borderColor: "#f3f3ee" }}>
      <td className="py-2 text-gray-500">{label}</td>
      <td className="py-2 text-right font-medium text-gray-800">{value}</td>
    </tr>
  );
}
