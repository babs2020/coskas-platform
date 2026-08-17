"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Input, Select, PrimaryButton } from "@/components/ui";

export default function NewSectionForm({ parentOptions }: { parentOptions: { id: number; label: string }[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    nom: "",
    niveau: "Communal",
    region: "",
    departement: "",
    communeVille: "",
    pays: "",
    sectionParenteId: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const res = await fetch("/api/sections", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        sectionParenteId: form.sectionParenteId ? Number(form.sectionParenteId) : undefined,
      }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Erreur lors de la création.");
      return;
    }
    router.push(`/sections/${data.section.id}`);
  }

  return (
    <Card className="p-6 sm:p-8">
      {error && (
        <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Nom de la section *" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
        <Select label="Niveau *" value={form.niveau} onChange={(e) => setForm({ ...form, niveau: e.target.value })}>
          <option value="Communal">Communal</option>
          <option value="Departemental">Départemental</option>
          <option value="Regional">Régional</option>
          <option value="National">National</option>
          <option value="International">International</option>
        </Select>
        <Select
          label="Section parente"
          value={form.sectionParenteId}
          onChange={(e) => setForm({ ...form, sectionParenteId: e.target.value })}
        >
          <option value="">Aucune (racine)</option>
          {parentOptions.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Région" value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })} />
          <Input label="Département" value={form.departement} onChange={(e) => setForm({ ...form, departement: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Commune / Ville" value={form.communeVille} onChange={(e) => setForm({ ...form, communeVille: e.target.value })} />
          <Input label="Pays (international)" value={form.pays} onChange={(e) => setForm({ ...form, pays: e.target.value })} />
        </div>
        <PrimaryButton type="submit" className="w-full" disabled={loading}>
          {loading ? "Création…" : "Créer la section"}
        </PrimaryButton>
      </form>
    </Card>
  );
}
