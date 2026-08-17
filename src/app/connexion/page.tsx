"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, Input, PrimaryButton } from "@/components/ui";

export default function ConnexionPage() {
  const router = useRouter();
  const [identifiant, setIdentifiant] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifiant, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Erreur de connexion");
        setLoading(false);
        return;
      }
      router.push("/tableau-de-bord");
      router.refresh();
    } catch {
      setError("Une erreur réseau est survenue.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 lg:px-8 py-16">
      <h1 className="text-2xl font-bold mb-1 text-center" style={{ color: "var(--coskas-green-900)" }}>
        Connexion
      </h1>
      <p className="text-sm text-gray-500 mb-8 text-center">Accédez à votre espace membre COSKAS</p>

      <Card className="p-6 sm:p-8">
        {error && (
          <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email ou téléphone"
            value={identifiant}
            onChange={(e) => setIdentifiant(e.target.value)}
            required
          />
          <Input
            label="Mot de passe"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <PrimaryButton type="submit" className="w-full" disabled={loading}>
            {loading ? "Connexion…" : "Se connecter"}
          </PrimaryButton>
        </form>
        <p className="mt-6 text-center text-sm text-gray-500">
          Pas encore membre ?{" "}
          <Link href="/inscription" className="font-semibold" style={{ color: "var(--coskas-green-700)" }}>
            Adhérer maintenant
          </Link>
        </p>
      </Card>
    </div>
  );
}
