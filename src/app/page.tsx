import Link from "next/link";
import { getCurrentMember } from "@/lib/auth";
import { Card } from "@/components/ui";

export default async function HomePage() {
  const member = await getCurrentMember();

  return (
    <div>
      <section
        className="pattern-islamic"
        style={{
          background: "linear-gradient(135deg, var(--coskas-green-950), var(--coskas-green-800))",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-28 text-center text-white">
          <p className="uppercase tracking-[0.3em] text-xs mb-4" style={{ color: "var(--coskas-gold-400)" }}>
            Comité d'Organisation au Service de Khalifa Ababacar Sy
          </p>
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
            La plateforme numérique <br className="hidden sm:block" /> du COSKAS
          </h1>
          <p className="mt-6 max-w-2xl mx-auto text-white/80">
            Adhésion, structuration hiérarchique des sections, gestion des commissions et paiement
            des cotisations — au service de la Hadara de Seydi Hadji Malick SY.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            {member ? (
              <Link
                href="/tableau-de-bord"
                className="px-6 py-3 rounded-lg font-semibold"
                style={{ background: "var(--coskas-gold-500)", color: "var(--coskas-green-950)" }}
              >
                Accéder à mon tableau de bord
              </Link>
            ) : (
              <>
                <Link
                  href="/inscription"
                  className="px-6 py-3 rounded-lg font-semibold"
                  style={{ background: "var(--coskas-gold-500)", color: "var(--coskas-green-950)" }}
                >
                  Adhérer maintenant
                </Link>
                <Link href="/connexion" className="px-6 py-3 rounded-lg font-semibold border border-white/40 text-white">
                  J'ai déjà un compte
                </Link>
              </>
            )}
          </div>
          <p className="mt-4 italic text-sm" style={{ color: "var(--coskas-gold-400)" }}>
            Foi, Discipline, Discrétion
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-2xl font-bold text-center mb-2" style={{ color: "var(--coskas-green-900)" }}>
          Une mission, une communauté
        </h2>
        <p className="text-center text-gray-600 max-w-2xl mx-auto mb-12">
          Le COSKAS regroupe les talibés de la Hadara dans leur globalité, tout en respectant
          l'autonomie des Dahiras.
        </p>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { titre: "Coordonner", texte: "L'effort de tous les talibés pour le développement de la foi islamique et de la pratique de la Tarikha Tidiane." },
            { titre: "Développer", texte: "Un climat de parenté, de fraternité, de compréhension et de solidarité entre tous, jeunes et adultes." },
            { titre: "Porter au loin", texte: "L'enseignement de Seydi Hadji Malick SY (RTA), et les besoins du Mawloud." },
            { titre: "Participer", texte: "À toutes les activités socio-économiques et culturelles initiées par la Hadara." },
          ].map((item) => (
            <Card key={item.titre} className="p-6">
              <h3 className="font-semibold mb-2" style={{ color: "var(--coskas-green-700)" }}>
                {item.titre}
              </h3>
              <p className="text-sm text-gray-600">{item.texte}</p>
            </Card>
          ))}
        </div>
      </section>

      <section style={{ background: "var(--coskas-green-50)" }} className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="text-center">
              <p className="text-4xl font-bold" style={{ color: "var(--coskas-green-800)" }}>
                10 000 FCFA
              </p>
              <p className="text-sm text-gray-600 mt-1">Cotisation annuelle, réglable via Wave, Orange Money ou carte bancaire</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold" style={{ color: "var(--coskas-green-800)" }}>
                5 niveaux
              </p>
              <p className="text-sm text-gray-600 mt-1">Communal → Départemental → Régional → National → International</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold" style={{ color: "var(--coskas-green-800)" }}>
                100%
              </p>
              <p className="text-sm text-gray-600 mt-1">Numérique : reçu et carte de membre générés automatiquement</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
