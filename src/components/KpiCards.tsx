import type { Kpis } from "../api";

export function KpiCards({ kpis, mode }: { kpis: Kpis; mode: string }) {
  const items = [
    { label: "Concerts", value: kpis.nb_concerts },
    { label: "Groupes", value: kpis.nb_groupes },
    { label: "Durée moyenne (min)", value: kpis.duree_moyenne },
    { label: "Scènes", value: kpis.nb_scenes },
  ];
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {items.map((it) => (
        <div key={it.label} className="card flex flex-col items-center py-5 border-l-4 border-l-[#E31C23]">
          <span className="text-3xl font-bold text-[#E31C23]">{it.value}</span>
          <span className="text-xs uppercase tracking-wide text-[#B8B8B8] mt-1">{it.label}</span>
        </div>
      ))}
      <div className="col-span-2 lg:col-span-4 text-[11px] text-[#8B8B8B] text-right">
        Source : {mode === "demo" ? "données de démonstration (base non connectée)" : "PostgreSQL hfbands"}
      </div>
    </div>
  );
}
