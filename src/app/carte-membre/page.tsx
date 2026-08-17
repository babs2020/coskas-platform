import { redirect } from "next/navigation";
import { getCurrentMember } from "@/lib/auth";
import QRCode from "qrcode";
import PrintCardButton from "./PrintCardButton";

export default async function CarteMembrePage() {
  const member = await getCurrentMember();
  if (!member) redirect("/connexion");

  if (!member.carteMembreNumero) {
    return (
      <div className="mx-auto max-w-lg px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-xl font-bold mb-2" style={{ color: "var(--coskas-green-900)" }}>
          Carte non disponible
        </h1>
        <p className="text-gray-600">
          Votre carte de membre numérique sera générée automatiquement après le paiement de votre
          première cotisation.
        </p>
        <a href="/adhesion" className="mt-6 inline-block px-4 py-2.5 rounded-lg text-sm font-semibold text-white" style={{ background: "var(--coskas-green-700)" }}>
          Payer ma cotisation
        </a>
      </div>
    );
  }

  const qrPayload = JSON.stringify({
    carte: member.carteMembreNumero,
    membre: `${member.prenom} ${member.nom}`,
    section: member.section?.nom,
  });
  const qrDataUrl = await QRCode.toDataURL(qrPayload, { margin: 1, width: 160 });

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-6 flex justify-end print:hidden">
        <PrintCardButton />
      </div>

      <div
        id="carte"
        className="rounded-2xl overflow-hidden shadow-lg text-white"
        style={{ background: "linear-gradient(135deg, var(--coskas-green-900), var(--coskas-green-700))" }}
      >
        <div className="p-5 flex items-center justify-between border-b border-white/20">
          <div>
            <p className="font-bold tracking-wide">COSKAS</p>
            <p className="text-[10px] text-white/70">Carte de membre numérique</p>
          </div>
          <p className="text-[10px] font-mono px-2 py-1 rounded" style={{ background: "var(--coskas-gold-500)", color: "var(--coskas-green-950)" }}>
            {member.carteMembreNumero}
          </p>
        </div>

        <div className="p-5 flex gap-4 items-center">
          <div className="h-20 w-20 rounded-lg bg-white/10 flex items-center justify-center text-2xl font-bold shrink-0">
            {member.prenom[0]}
            {member.nom[0]}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-lg truncate">
              {member.prenom} {member.nom}
            </p>
            <p className="text-xs text-white/70 truncate">{member.section?.nom ?? "—"}</p>
            <p className="text-xs text-white/70">{member.fonctionDansSection || "Membre"}</p>
          </div>
        </div>

        <div className="px-5 pb-5 flex items-end justify-between">
          <div className="text-[11px] space-y-0.5 text-white/70">
            <p>Adhésion : {new Date(member.dateAdhesion).toLocaleDateString("fr-FR")}</p>
            <p>Valide pour l'année : {new Date().getFullYear()}</p>
            <p className="italic mt-1" style={{ color: "var(--coskas-gold-400)" }}>
              Foi, Discipline, Discrétion
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrDataUrl} alt="QR code de vérification" className="h-16 w-16 rounded bg-white p-1" />
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-gray-400">
        Présentez cette carte (numérique ou imprimée) lors des activités et rassemblements du COSKAS.
      </p>
    </div>
  );
}
