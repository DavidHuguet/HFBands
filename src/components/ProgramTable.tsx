import { useMemo, useState } from "react";
import type { ProgrammeRow } from "../api";
import { colorFor } from "../theme";

const PER_PAGE = 25;

export function ProgramTable({ rows, filters }: {
  rows: ProgrammeRow[];
  filters?: { style: string | string[]; scene: string | string[]; date: string | string[] };
}) {
  const [page, setPage] = useState(0);
  // rows est déjà filtré depuis App.tsx, pas besoin de refiltrer
  const filtered = useMemo(() => rows
    .sort((a, b) => a.date.localeCompare(b.date) || a.nom_groupe.localeCompare(b.nom_groupe)),
  [rows]);
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const p = Math.min(page, pages - 1);
  const view = filtered.slice(p * PER_PAGE, (p + 1) * PER_PAGE);

  // Si aucune ligne, afficher un message clair
  if (filtered.length === 0) {
    return (
      <div className="card" style={{ minHeight: "200px" }}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold uppercase tracking-wide">Programmation</h3>
          <span className="text-[11px] text-[#8B8B8B]">0 concerts</span>
        </div>
        <div className="p-4 text-center text-[#8B8B8B] text-xs">
          Aucun concert ne correspond aux filtres actuels.
        </div>
      </div>
    );
  }

  return (
    <div className="card" style={{ minHeight: "200px" }}>
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide">Programmation</h3>
        <span className="text-[11px] text-[#8B8B8B]">{filtered.length} concerts</span>
      </div>
      <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-[#141414]">
            <tr className="text-left text-[#B8B8B8]">
              {["Date", "Scène", "Groupe", "Style", "Pays"].map((h) => (
                <th key={h} className="px-2 py-2 border-b border-[#2A2A2A]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.map((r, i) => (
              <tr key={i} className="hover:bg-[#1E1E1E]">
                <td className="px-2 py-1.5 text-[#B8B8B8]">{r.date}</td>
                <td className="px-2 py-1.5" style={{ color: colorFor(r.scene) }}>{r.scene}</td>
                <td className="px-2 py-1.5 font-semibold">{r.nom_groupe}</td>
                <td className="px-2 py-1.5">{r.style}</td>
                <td className="px-2 py-1.5 text-[#B8B8B8]">{r.pays}</td>
              </tr>
            ))}
            {view.length === 0 && (
              <tr><td colSpan={5} className="px-2 py-6 text-center text-[#8B8B8B]">Aucun concert pour ces filtres.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3 mt-3 text-xs">
        <button className="px-3 py-1 rounded border border-[#3A3A3A] hover:border-[#294EAA] disabled:opacity-40"
          disabled={p === 0} onClick={() => setPage(p - 1)}>Précédent</button>
        <span className="text-[#8B8B8B]">Page {p + 1} / {pages}</span>
        <button className="px-3 py-1 rounded border border-[#3A3A3A] hover:border-[#294EAA] disabled:opacity-40"
          disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>Suivant</button>
      </div>
    </div>
  );
}
