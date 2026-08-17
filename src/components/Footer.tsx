import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-16 border-t" style={{ background: "var(--coskas-green-950)", borderColor: "var(--coskas-green-800)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 text-white/70 text-sm">
        <div className="grid gap-8 sm:grid-cols-3">
          <div>
            <div className="mb-2">
              <Logo size={36} textColor="white" />
            </div>
            <p>Comité d'Organisation au Service de Khalifa Ababacar Sy</p>
            <p className="italic mt-2" style={{ color: "var(--coskas-gold-400)" }}>
              Foi, Discipline, Discrétion
            </p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">Siège social</p>
            <p>Tivaouane, Sénégal</p>
            <p>Président National : Mame Ousmane SAMB</p>
            <p>Tél : +221 77 389 66 47</p>
          </div>
          <div>
            <p className="font-semibold text-white mb-1">Plateforme numérique</p>
            <p>Adhésions, sections, commissions et cotisations digitalisées.</p>
          </div>
        </div>
        <p className="mt-8 text-xs text-white/40">
          © {new Date().getFullYear()} COSKAS — Document rédigé dans le cadre de la digitalisation du COSKAS.
        </p>
      </div>
    </footer>
  );
}
