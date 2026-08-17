"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Input, PrimaryButton } from "@/components/ui";

type Props = {
  initial: {
    profession: string | null;
    adresse: string;
    telephone: string;
    email: string | null;
    fonctionDansSection: string | null;
  };
};

export default function ProfileForm({ initial }: Props) {
  const router = useRouter();
  const [form, setForm] = useState({
    profession: initial.profession ?? "",
    adresse: initial.adresse,
    telephone: initial.telephone,
    email: initial.email ?? "",
    fonctionDansSection: initial.fonctionDansSection ?? "",
  });
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const res = await fetch("/api/members/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setLoading(false);
    if (res.ok) {
      setMessage("Profil mis à jour avec succès.");
      setEditing(false);
      router.refresh();
    } else {
      const data = await res.json();
      setMessage(data.error ?? "Erreur lors de la mise à jour.");
    }
  }

  if (!editing) {
    return (
      <div>
        {message && <p className="text-sm text-green-700 mb-3">{message}</p>}
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <Field label="Profession" value={form.profession || "—"} />
          <Field label="Fonction dans la section" value={form.fonctionDansSection || "—"} />
          <Field label="Adresse" value={form.adresse} />
          <Field label="Téléphone" value={form.telephone} />
          <Field label="Email" value={form.email || "—"} />
        </dl>
        <button
          onClick={() => setEditing(true)}
          className="mt-6 text-sm font-semibold"
          style={{ color: "var(--coskas-green-700)" }}
        >
          Modifier mes informations
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <Input label="Profession" value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} />
      <Input
        label="Fonction dans la section"
        value={form.fonctionDansSection}
        onChange={(e) => setForm({ ...form, fonctionDansSection: e.target.value })}
      />
      <Input label="Adresse" value={form.adresse} onChange={(e) => setForm({ ...form, adresse: e.target.value })} />
      <Input label="Téléphone" value={form.telephone} onChange={(e) => setForm({ ...form, telephone: e.target.value })} />
      <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <div className="flex gap-3">
        <PrimaryButton type="submit" disabled={loading}>
          {loading ? "Enregistrement…" : "Enregistrer"}
        </PrimaryButton>
        <button type="button" onClick={() => setEditing(false)} className="text-sm text-gray-500">
          Annuler
        </button>
      </div>
    </form>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-gray-400 text-xs uppercase tracking-wide">{label}</dt>
      <dd className="text-gray-800 font-medium mt-0.5">{value}</dd>
    </div>
  );
}
