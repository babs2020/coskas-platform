"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, PrimaryButton, GoldButton, Input } from "@/components/ui";
import clsx from "clsx";

const MODES = [
  { id: "Wave", label: "Wave", color: "#1DC8E0", placeholder: "Numéro Wave (+221 7X XXX XX XX)" },
  { id: "Orange Money", label: "Orange Money", color: "#FF7900", placeholder: "Numéro Orange Money" },
  { id: "Carte bancaire", label: "Carte bancaire", color: "#1c6635", placeholder: "Numéro de carte (16 chiffres)" },
] as const;

export default function PaymentForm({ simulationMode }: { simulationMode: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<(typeof MODES)[number]["id"]>("Wave");
  const [identifiant, setIdentifiant] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<{ numeroRecu: string; paymentId: number } | null>(null);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (identifiant.trim().length < 4) {
      setError("Veuillez renseigner un identifiant de paiement valide.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/adhesion/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modePaiement: mode, identifiantPaiement: identifiant }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error ?? data.message ?? "Le paiement a échoué.");
        setLoading(false);
        return;
      }
      setSuccess({ numeroRecu: data.payment.numeroRecu, paymentId: data.payment.id });
      router.refresh();
    } catch {
      setError("Une erreur réseau est survenue.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <Card className="p-8 text-center">
        <div
          className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full text-2xl"
          style={{ background: "var(--coskas-green-100)" }}
        >
          ✅
        </div>
        <h2 className="text-xl font-bold mb-1" style={{ color: "var(--coskas-green-900)" }}>
          Paiement confirmé !
        </h2>
        <p className="text-gray-600 mb-1">Votre cotisation a été enregistrée avec succès.</p>
        <p className="text-sm text-gray-500 mb-6">
          Reçu numérique <span className="font-mono font-semibold">{success.numeroRecu}</span>
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <GoldButton onClick={() => router.push(`/adhesion/recu/${success.paymentId}`)}>
            Voir mon reçu
          </GoldButton>
          <PrimaryButton onClick={() => router.push("/carte-membre")}>Voir ma carte de membre</PrimaryButton>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 sm:p-8">
      {simulationMode && (
        <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          Mode démonstration : aucune transaction réelle n'est effectuée. Le paiement est simulé pour
          illustrer le parcours complet (branchement des vraies API Wave / Orange Money / carte bancaire
          documenté dans le README).
        </div>
      )}
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <form onSubmit={handlePay} className="space-y-6">
        <div>
          <p className="text-sm font-medium text-gray-700 mb-2">Choisissez votre mode de paiement</p>
          <div className="grid grid-cols-3 gap-3">
            {MODES.map((m) => (
              <button
                type="button"
                key={m.id}
                onClick={() => setMode(m.id)}
                className={clsx(
                  "rounded-lg border-2 px-3 py-3 text-sm font-semibold transition-colors",
                  mode === m.id ? "border-current" : "border-gray-200 text-gray-500"
                )}
                style={mode === m.id ? { borderColor: m.color, color: m.color, background: `${m.color}10` } : {}}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <Input
          label={MODES.find((m) => m.id === mode)!.placeholder}
          value={identifiant}
          onChange={(e) => setIdentifiant(e.target.value)}
          required
        />

        <div className="flex items-center justify-between rounded-lg px-4 py-3" style={{ background: "var(--coskas-green-50)" }}>
          <span className="text-sm text-gray-600">Montant à payer</span>
          <span className="text-lg font-bold" style={{ color: "var(--coskas-green-800)" }}>
            10 000 FCFA
          </span>
        </div>

        <GoldButton type="submit" className="w-full" disabled={loading}>
          {loading ? "Traitement du paiement…" : `Payer avec ${mode}`}
        </GoldButton>
      </form>
    </Card>
  );
}
