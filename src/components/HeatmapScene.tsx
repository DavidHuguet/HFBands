import { useMemo } from "react";
import type { ChargeScenes } from "../api";
import { colorFor } from "../theme";

export function HeatmapScene({ charge, scenes, scene: selectedScene, date: selectedDate }: { charge: ChargeScenes; scenes: string[]; scene?: string; date?: string }) {
  const { grid, scenes: rows } = charge;
  
  // Filtrer les scènes à afficher
  const filteredScenes = selectedScene ? rows.filter(s => s === selectedScene) : rows;
  
  // Filtrer les heures à afficher
  const filteredGrid = selectedDate ? grid.filter(g => g.heure === selectedDate) : grid;
  
  const max = useMemo(
    () => Math.max(1, ...filteredGrid.flatMap((g) => g.values)),
    [filteredGrid]
  );
  
  // Trouver les index des scènes filtrées dans les scènes originales
  const sceneIndices = filteredScenes.map(s => rows.indexOf(s));
  
  return (
    <div className="card">
      <h3 className="text-sm font-semibold uppercase tracking-wide mb-3">Charge des scènes (heure × scène)</h3>
      <div className="overflow-x-auto">
        <table className="text-xs border-separate border-spacing-[2px]">
          <thead>
            <tr>
              <th className="sticky left-0 bg-[#141414] px-2 text-left text-[#B8B8B8]">Heure</th>
              {filteredScenes.map((s) => (
                <th key={s} className="px-2 text-[#B8B8B8]"
                  style={{ color: scenes.includes(s) ? colorFor(s) : undefined }}>
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredGrid.map((g) => (
              <tr key={g.heure}>
                <td className="sticky left-0 bg-[#141414] px-2 text-[#B8B8B8]">{g.heure}</td>
                {sceneIndices.map((idx) => {
                  const v = g.values[idx];
                  return (
                    <td key={idx} className="rounded text-center tabular-nums"
                      style={{
                        background: v === 0 ? "#1B1B1B" : `rgba(41, 78, 170, ${0.15 + 0.85 * (v / max)})`,
                        color: v === 0 ? "#555" : v / max > 0.5 ? "#fff" : "#F5F5F5",
                        padding: "4px 10px",
                      }}>
                      {v || "·"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
