import { useMemo } from "react";
import type { ChargeScenes } from "../api";
import { colorFor } from "../theme";

export function HeatmapScene({ charge, scenes }: { charge: ChargeScenes; scenes: string[] }) {
  const { grid, scenes: rows } = charge;
  const max = useMemo(
    () => Math.max(1, ...grid.flatMap((g) => g.values)),
    [grid]
  );
  return (
    <div className="card">
      <h3 className="text-sm font-semibold uppercase tracking-wide mb-3">Charge des scènes (heure × scène)</h3>
      <div className="overflow-x-auto">
        <table className="text-xs border-separate border-spacing-[2px]">
          <thead>
            <tr>
              <th className="sticky left-0 bg-[#141414] px-2 text-left text-[#B8B8B8]">Heure</th>
              {rows.map((s) => (
                <th key={s} className="px-2 text-[#B8B8B8]"
                  style={{ color: scenes.includes(s) ? colorFor(s) : undefined }}>
                  {s}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grid.map((g) => (
              <tr key={g.heure}>
                <td className="sticky left-0 bg-[#141414] px-2 text-[#B8B8B8]">{g.heure}</td>
                {g.values.map((v, i) => (
                  <td key={i} className="rounded text-center tabular-nums"
                    style={{
                      background: v === 0 ? "#1B1B1B" : `rgba(227, 28, 35, ${0.15 + 0.85 * (v / max)})`,
                      color: v === 0 ? "#555" : v / max > 0.5 ? "#fff" : "#F5F5F5",
                      padding: "4px 10px",
                    }}>
                    {v || "·"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
