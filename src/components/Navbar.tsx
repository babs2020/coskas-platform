import Link from "next/link";
import { getCurrentMember, ROLE_LABELS } from "@/lib/auth";
import Logo from "./Logo";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const member = await getCurrentMember();

  const links = member
    ? [
        { href: "/tableau-de-bord", label: "Tableau de bord" },
        { href: "/sections", label: "Sections" },
        { href: "/adhesion", label: "Adhésion" },
        { href: "/paiements", label: "Paiements" },
        { href: "/profil", label: "Mon profil" },
      ]
    : [
        { href: "/", label: "Accueil" },
        { href: "/sections", label: "Sections" },
      ];

  return (
    <header className="sticky top-0 z-40 border-b" style={{ background: "var(--coskas-green-900)", borderColor: "var(--coskas-green-700)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="shrink-0 flex items-center">
            <Logo size={44} textColor="white" />
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="px-3 py-2 rounded-md text-sm font-medium text-white/90 hover:bg-white/10 hover:text-white transition-colors"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {member ? (
              <>
                <span className="hidden sm:block text-xs text-white/70">
                  {member.prenom} {member.nom}
                  <span className="block text-[10px] uppercase tracking-wide" style={{ color: "var(--coskas-gold-400)" }}>
                    {ROLE_LABELS[member.role]}
                  </span>
                </span>
                <LogoutButton />
              </>
            ) : (
              <>
                <Link
                  href="/connexion"
                  className="px-3 py-2 rounded-md text-sm font-medium text-white/90 hover:bg-white/10"
                >
                  Connexion
                </Link>
                <Link
                  href="/inscription"
                  className="px-4 py-2 rounded-md text-sm font-semibold"
                  style={{ background: "var(--coskas-gold-500)", color: "var(--coskas-green-950)" }}
                >
                  Adhérer
                </Link>
              </>
            )}
          </div>
        </div>
        <nav className="md:hidden flex flex-wrap gap-1 pb-3">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-3 py-1.5 rounded-md text-xs font-medium text-white/90 hover:bg-white/10"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
