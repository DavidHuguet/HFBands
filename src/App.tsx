import { useEffect, useState } from "react";
import { api, type ChargeScenes, type Kpis, type LabelValue, type ProgrammeRow, type Reco, type Repartitions, type StyleRow } from "./api";
import { KpiCards } from "./components/KpiCards";
import { BarStat, Card, PieStat } from "./components/Stats";
import { HeatmapScene } from "./components/HeatmapScene";
import { RecoGraph } from "./components/RecoGraph";
import { ProgramTable } from "./components/ProgramTable";

export default function App() {
  const [mode, setMode] = useState("demo");
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [concertsJour, setConcertsJour] = useState<LabelValue[]>([]);
  const [topGroupes, setTopGroupes] = useState<LabelValue[]>([]);
  const [repartitions, setRepartitions] = useState<Repartitions | null>(null);
  const [charge, setCharge] = useState<ChargeScenes | null>(null);
  const [styles, setStyles] = useState<StyleRow[]>([]);
  const [recos, setRecos] = useState<Reco[]>([]);
  const [programme, setProgramme] = useState<ProgrammeRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [style, setStyle] = useState("");
  const [scene, setScene] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    console.log("Chargement des données...");
    Promise.all([
      api.mode(), api.kpis(), api.concertsJour(), api.topGroupes(),
      api.repartitions(), api.chargeScenes(), api.styles(),
      api.recommandations(), api.programmation(),
    ]).then(([m, k, cj, tg, rep, ch, st, rc, pr]) => {
      console.log("Données chargées avec succès", {m, k, cj, tg, rep, ch, st, rc, pr});
      setMode(m.mode); setKpis(k); setConcertsJour(cj); setTopGroupes(tg);
      setRepartitions(rep); setCharge(ch); setStyles(st); setRecos(rc); setProgramme(pr);
    }).catch((e) => {
      console.error("Erreur lors du chargement", e);
      setError(String(e));
    });
  }, []);

  const styleOptions = [...new Set(programme.map((p) => p.style))].filter(Boolean).sort();
  const sceneOptions = [...new Set(programme.map((p) => p.scene))].filter(Boolean).sort();
  const dateOptions = [...new Set(programme.map((p) => p.date))].sort();
  const filteredRecos = style
    ? recos.filter((r) => r.style1 === style && r.style2 === style)
    : recos;

  if (error) {
    return <div className="p-10 text-center text-[#E31C23]">Erreur de chargement : {error}<br />
      Vérifiez que <code>npm run build</code> (étape snapshot de données) a bien été exécuté.</div>;
  }
  if (!kpis) return <div className="p-10 text-center text-white text-xl">Chargement en cours...</div>;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5]">
      <header className="border-b border-[#2A2A2A] px-6 py-4 flex flex-wrap items-center gap-4 sticky top-0 bg-[#0A0A0A] z-10">
        <h1 className="text-xl font-black tracking-tight">
          <span className="text-[#E31C23]">HF</span>Bands — Hellfest Programmation &amp; Groupes
        </h1>
        <div className="flex gap-3 ml-auto flex-wrap text-xs">
          <FilterSelect label="Style" value={style} options={styleOptions} onChange={setStyle} />
          <FilterSelect label="Scène" value={scene} options={sceneOptions} onChange={setScene} />
          <FilterSelect label="Date" value={date} options={dateOptions} onChange={setDate} />
          {(style || scene || date) && (
            <button className="px-3 py-1.5 rounded border border-[#3A3A3A] hover:border-[#E31C23]"
              onClick={() => { setStyle(""); setScene(""); setDate(""); }}>Réinitialiser</button>
          )}
        </div>
      </header>

      <main className="p-6 space-y-6 max-w-[1400px] mx-auto">
        <KpiCards kpis={kpis} mode={mode} />

        <div className="grid gap-4 lg:grid-cols-2">
          <BarStat title="Concerts par jour" data={concertsJour} height={280} />
          <BarStat title="Top 20 groupes" data={topGroupes} vertical height={520} colorLabelKey />
        </div>

        {repartitions && (
          <div className="grid gap-4 md:grid-cols-3">
            <PieStat title="Répartition par style" data={repartitions.styles} height={260} />
            <PieStat title="Répartition par pays" data={repartitions.pays} height={260} />
            <PieStat title="Répartition par notoriété" data={repartitions.notoriete} height={260} />
          </div>
        )}

        {charge && <HeatmapScene charge={charge} scenes={sceneOptions} />}

        <div className="grid gap-4 lg:grid-cols-2">
          <Card title="Hiérarchie des styles">
            <ul className="text-xs space-y-1 max-h-[300px] overflow-y-auto">
              {styles.slice().sort((a, b) => b.nb_groupes - a.nb_groupes).map((s) => (
                <li key={s.id_style} className="flex justify-between px-2 py-1 rounded hover:bg-[#1E1E1E]">
                  <span>
                    <button className="hover:text-[#E31C23]" onClick={() => setStyle(s.style)}>{s.style}</button>
                    {s.style_parent && <span className="text-[#8B8B8B]"> ← {s.style_parent}</span>}
                  </span>
                  <span className="text-[#B8B8B8] tabular-nums">{s.nb_groupes} groupes</span>
                </li>
              ))}
            </ul>
          </Card>
          <ProgramTable rows={programme} filters={{ style, scene, date }} />
        </div>

        <RecoGraph recos={filteredRecos} />
      </main>

      <footer className="px-6 py-4 text-[11px] text-[#8B8B8B] border-t border-[#2A2A2A]">
        HFBands — reproduction du dashboard Superset « Hellfest — Programmation &amp; Groupes » (chartes : reprod. Superset / charte Hellfest).
      </footer>
    </div>
  );
}

function FilterSelect({ label, value, options, onChange }: {
  label: string; value: string; options: string[]; onChange: (v: string) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-[#B8B8B8]">
      {label}
      <select className="bg-[#141414] border border-[#3A3A3A] rounded px-2 py-1 text-[#F5F5F5]"
        value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Tous</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}
