"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Input, Select, PrimaryButton } from "@/components/ui";

type SectionFlat = {
  id: number;
  nom: string;
  niveau: string;
  region: string | null;
  departement: string | null;
  communeVille: string | null;
};

export default function InscriptionPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [sections, setSections] = useState<SectionFlat[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    prenom: "",
    nom: "",
    dateNaissance: "",
    lieuNaissance: "",
    sexe: "M",
    profession: "",
    adresse: "",
    telephone: "",
    email: "",
    fonctionDansSection: "",
    region: "",
    departement: "",
    sectionId: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    fetch("/api/sections?format=flat")
      .then((r) => r.json())
      .then((d) => setSections((d.sections ?? []).filter((s: SectionFlat) => s.niveau === "Communal")));
  }, []);

  const regions = useMemo(
    () => Array.from(new Set(sections.map((s) => s.region).filter(Boolean))) as string[],
    [sections]
  );
  const departements = useMemo(
    () =>
      Array.from(
        new Set(sections.filter((s) => s.region === form.region).map((s) => s.departement).filter(Boolean))
      ) as string[],
    [sections, form.region]
  );
  const communesSections = useMemo(
    () => sections.filter((s) => s.region === form.region && s.departement === form.departement),
    [sections, form.region, form.departement]
  );

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function nextStep() {
    setError(null);
    if (step === 1) {
      if (!form.prenom || !form.nom || !form.dateNaissance || !form.lieuNaissance || !form.adresse || !form.telephone) {
        setError("Veuillez remplir tous les champs obligatoires.");
        return;
      }
    }
    if (step === 2 && !form.sectionId) {
      setError("Veuillez sélectionner votre section d'appartenance.");
      return;
    }
    setStep((s) => s + 1);
  }

  async function handleSubmit() {
    setError(null);
    if (form.password.length < 6) {
      setError("Le mot de passe doit contenir au moins 6 caractères.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Les mots de passe ne correspondent pas.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, sectionId: Number(form.sectionId) }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Une erreur est survenue.");
        setLoading(false);
        return;
      }
      router.push("/adhesion");
      router.refresh();
    } catch {
      setError("Une erreur réseau est survenue.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-2xl font-bold mb-1" style={{ color: "var(--coskas-green-900)" }}>
        Bulletin d'engagement — Adhésion COSKAS
      </h1>
      <p className="text-sm text-gray-500 mb-8">Étape {step} sur 3</p>

      <div className="flex gap-2 mb-8">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="h-1.5 flex-1 rounded-full"
            style={{ background: i <= step ? "var(--coskas-green-700)" : "#e5e5e0" }}
          />
        ))}
      </div>

      <Card className="p-6 sm:p-8">
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800">Identité</h2>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Prénom *" value={form.prenom} onChange={(e) => update("prenom", e.target.value)} />
              <Input label="Nom *" value={form.nom} onChange={(e) => update("nom", e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Date de naissance *"
                type="date"
                value={form.dateNaissance}
                onChange={(e) => update("dateNaissance", e.target.value)}
              />
              <Input
                label="Lieu de naissance *"
                value={form.lieuNaissance}
                onChange={(e) => update("lieuNaissance", e.target.value)}
              />
            </div>
            <Select label="Sexe *" value={form.sexe} onChange={(e) => update("sexe", e.target.value)}>
              <option value="M">Masculin</option>
              <option value="F">Féminin</option>
            </Select>
            <Input label="Profession" value={form.profession} onChange={(e) => update("profession", e.target.value)} />
            <Input label="Adresse *" value={form.adresse} onChange={(e) => update("adresse", e.target.value)} />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Téléphone *" value={form.telephone} onChange={(e) => update("telephone", e.target.value)} placeholder="+221 7X XXX XX XX" />
              <Input label="Email" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
            </div>
            <Input
              label="Fonction souhaitée dans la section"
              value={form.fonctionDansSection}
              onChange={(e) => update("fonctionDansSection", e.target.value)}
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800">Localisation et section d'appartenance (R1)</h2>
            <Select
              label="Région *"
              value={form.region}
              onChange={(e) => setForm((f) => ({ ...f, region: e.target.value, departement: "", sectionId: "" }))}
            >
              <option value="">Sélectionnez une région</option>
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
            <Select
              label="Département *"
              value={form.departement}
              onChange={(e) => setForm((f) => ({ ...f, departement: e.target.value, sectionId: "" }))}
              disabled={!form.region}
            >
              <option value="">Sélectionnez un département</option>
              {departements.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </Select>
            <Select
              label="Section communale *"
              value={form.sectionId}
              onChange={(e) => update("sectionId", e.target.value)}
              disabled={!form.departement}
            >
              <option value="">Sélectionnez votre section</option>
              {communesSections.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nom} ({s.communeVille})
                </option>
              ))}
            </Select>
            {sections.length === 0 && (
              <p className="text-xs text-gray-400">Chargement des sections…</p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="font-semibold text-gray-800">Compte et sécurité</h2>
            <Input
              label="Mot de passe *"
              type="password"
              value={form.password}
              onChange={(e) => update("password", e.target.value)}
            />
            <Input
              label="Confirmer le mot de passe *"
              type="password"
              value={form.confirmPassword}
              onChange={(e) => update("confirmPassword", e.target.value)}
            />
            <p className="text-xs text-gray-500">
              En créant votre compte, vous serez ensuite invité(e) à régler votre cotisation annuelle de
              10 000 FCFA pour finaliser votre adhésion.
            </p>
          </div>
        )}

        <div className="mt-8 flex justify-between">
          {step > 1 ? (
            <button onClick={() => setStep((s) => s - 1)} className="text-sm font-medium text-gray-500 hover:text-gray-700">
              ← Retour
            </button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <PrimaryButton onClick={nextStep}>Continuer</PrimaryButton>
          ) : (
            <PrimaryButton onClick={handleSubmit} disabled={loading}>
              {loading ? "Création en cours…" : "Créer mon compte"}
            </PrimaryButton>
          )}
        </div>
      </Card>
    </div>
  );
}
