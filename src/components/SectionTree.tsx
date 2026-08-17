import Link from "next/link";
import type { SectionNode } from "@/lib/sections";
import { Badge } from "@/components/ui";

const NIVEAU_LABEL: Record<string, string> = {
  Communal: "Communal",
  Departemental: "Départemental",
  Regional: "Régional",
  National: "National",
  International: "International",
};

export default function SectionTree({ nodes, depth = 0 }: { nodes: SectionNode[]; depth?: number }) {
  return (
    <ul className={depth === 0 ? "space-y-2" : "space-y-2 mt-2 ml-5 border-l pl-4"} style={depth > 0 ? { borderColor: "#e5e5e0" } : {}}>
      {nodes.map((node) => (
        <li key={node.id}>
          <Link
            href={`/sections/${node.id}`}
            className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 hover:bg-[var(--coskas-green-50)] transition-colors"
          >
            <span className="flex items-center gap-2 min-w-0">
              <span className="font-medium text-gray-800 truncate">{node.nom}</span>
              <span className="text-xs text-gray-400 shrink-0">{NIVEAU_LABEL[node.niveau]}</span>
            </span>
            <span className="flex items-center gap-2 shrink-0">
              {node.statut !== "Active" && <Badge tone="gold">{node.statut}</Badge>}
              <span className="text-xs text-gray-400">{node.memberCount ?? 0} membre(s)</span>
            </span>
          </Link>
          {node.children.length > 0 && <SectionTree nodes={node.children} depth={depth + 1} />}
        </li>
      ))}
    </ul>
  );
}
