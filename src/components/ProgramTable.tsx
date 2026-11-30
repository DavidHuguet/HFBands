import { useMemo, useState } from "react";
import type { ProgrammeRow } from "../api";
import { colorFor } from "../theme";

const PER_PAGE = 25;

export function ProgramTable({ rows, filters }: {
  rows: ProgrammeRow[];
  filters: { style: string; scene: string; date: string };
}) {
  const [page, setPage] = useState(0);
  const filtered = useMemo(() => rows
    .filter((r) => (!filters.style || r.style === filters.style)
      && (!filters.scene || r.scene === filters.scene)
      && (!filters.date || r.date === filters.date))
    .sort((a, b) => `${a.date}${a.heure}`.localeCompare(`${b.date}${b.heure}`)),
  [rows, filters]);
  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const p = Math.min(page, pages - 1);
  const view = filtered.slice(p * PER_PAGE, (p + 1) * PER_PAGE);

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold uppercase tracking-wide">Programmation</h3>
        <span className="text-[11px] text-[#8B8B8B]">{filtered.length} concerts</span>
      </div>
      <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-[#141414]">
            <tr className="text-left text-[#B8B8B8]">
              {["Date", "Heure", "Scène", "Groupe", "Style", "Pays", "Notoriété", "Durée"].map((h) => (
                <th key={h} className="px-2 py-2 border-b border-[#2A2A2A]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.map((r, i) => (
              <tr key={i} className="hover:bg-[#1E1E1E]">
                <td className="px-2 py-1.5 text-[#B8B8B8]">{r.date}</td>
                <td className="px-2 py-1.5 text-[#B8B8B8]">{r.heure}</td>
                <td className="px-2 py-1.5" style={{ color: colorFor(r.scene) }}>{r.scene}</td>
                <td className="px-2 py-1.5 font-semibold">{r.nom_groupe}</td>
                <td className="px-2 py-1.5">{r.style}</td>
                <td className="px-2 py-1.5 text-[#B8B8B8]">{r.pays}</td>
                <td className="px-2 py-1.5 text-[#B8B8B8]">{r.notoriete}</td>
                <td className="px-2 py-1.5 text-[#B8B8B8]">{r.duree} min</td>
              </tr>
            ))}
            {view.length === 0 && (
              <tr><td colSpan={8} className="px-2 py-6 text-center text-[#8B8B8B]">Aucun concert pour ces filtres.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center gap-3 mt-3 text-xs">
        <button className="px-3 py-1 rounded border border-[#3A3A3A] hover:border-[#E31C23] disabled:opacity-40"
          disabled={p === 0} onClick={() => setPage(p - 1)}>Précédent</button>
        <span className="text-[#8B8B8B]">Page {p + 1} / {pages}</span>
        <button className="px-3 py-1 rounded border border-[#3A3A3A] hover:border-[#E31C23] disabled:opacity-40"
          disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>Suivant</button>
      </div>
    </div>
  );
}
