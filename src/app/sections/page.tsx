import { getSectionTree } from "@/lib/sections";
import { getCurrentMember, ADMIN_ROLES } from "@/lib/auth";
import { Card } from "@/components/ui";
import SectionTree from "@/components/SectionTree";
import Link from "next/link";

export default async function SectionsPage() {
  const [tree, member] = await Promise.all([getSectionTree(), getCurrentMember()]);
  const canCreate = member && ADMIN_ROLES.includes(member.role);

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex items-center justify-between mb-2">
        <h1 className="text-2xl font-bold" style={{ color: "var(--coskas-green-900)" }}>
          Annuaire hiérarchique des sections
        </h1>
        {canCreate && (
          <Link
            href="/administration/sections/nouvelle"
            className="text-sm font-semibold px-3 py-1.5 rounded-lg text-white"
            style={{ background: "var(--coskas-green-700)" }}
          >
            + Nouvelle section
          </Link>
        )}
      </div>
      <p className="text-sm text-gray-500 mb-8">
        Communal → Départemental → Régional → National → International
      </p>

      <Card className="p-6">
        <SectionTree nodes={tree} />
      </Card>
    </div>
  );
}
