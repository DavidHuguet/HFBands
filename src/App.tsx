import { useEffect, useState } from "react";
import type { MouseEvent } from "react";
import { api, type ChargeScenes, type Kpis, type LabelValue, type ProgrammeRow, type Reco, type Repartitions, type StyleRow, type YearStyleData } from "./api";
import { colorFor } from "./theme";
import { KpiCards } from "./components/KpiCards";
import { BarStat, Card, PieStat } from "./components/Stats";
import { TimelineYear } from "./components/TimelineYear";
import { HeatmapScene } from "./components/HeatmapScene";
import { RecoGraph } from "./components/RecoGraph";
import { ProgramTable } from "./components/ProgramTable";
import { WorldMap } from "./components/WorldMap";

export default function App() {
  const [mode, setMode] = useState("demo");
  const [kpis, setKpis] = useState<Kpis | null>(null);
  const [concertsJour, setConcertsJour] = useState<LabelValue[]>([]);
  const [concertsAnnee, setConcertsAnnee] = useState<YearStyleData[]>([]);
  const [topGroupes, setTopGroupes] = useState<LabelValue[]>([]);
  const [repartitions, setRepartitions] = useState<Repartitions | null>(null);
  const [charge, setCharge] = useState<ChargeScenes | null>(null);
  const [styles, setStyles] = useState<StyleRow[]>([]);
  const [recos, setRecos] = useState<Reco[]>([]);
  const [programme, setProgramme] = useState<ProgrammeRow[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [style, setStyle] = useState<string[]>([]);
  const [scene, setScene] = useState<string[]>([]);
  const [date, setDate] = useState<string[]>([]);

  useEffect(() => {
    console.log("Chargement des données...");
    Promise.all([
      api.mode(), api.kpis(), api.concertsJour(), api.concertsAnnee(), api.topGroupes(),
      api.repartitions(), api.chargeScenes(), api.styles(),
      api.recommandations(), api.programmation(),
    ]).then(([m, k, cj, ca, tg, rep, ch, st, rc, pr]) => {
      console.log("Données chargées avec succès", {m, k, cj, ca, tg, rep, ch, st, rc, pr});
      setMode(m.mode); setKpis(k); setConcertsJour(cj); setConcertsAnnee(ca); setTopGroupes(tg);
      setRepartitions(rep); setCharge(ch); setStyles(st); setRecos(rc); setProgramme(pr);
    }).catch((e) => {
      console.error("Erreur lors du chargement", e);
      setError(String(e));
    });
  }, []);

  const styleOptions = [...new Set(programme.map((p) => p.style))].filter(Boolean).sort();
  const sceneOptions = [...new Set(programme.map((p) => p.scene))].filter(Boolean).sort();
  const dateOptions = [...new Set(programme.map((p) => p.date.slice(0, 4)))].filter(Boolean).sort();
  
  // Filtrer le programme selon les sélections multiples
  const filteredProgramme = programme.filter((p) => 
    (style.length === 0 || style.includes(p.style)) && 
    (scene.length === 0 || scene.includes(p.scene)) && 
    (date.length === 0 || date.includes(p.date.slice(0, 4)))
  );
  
  // Recalculer les données filtrées pour les graphiques (concerts par année avec répartition par style)
  const filteredConcertsAnnee: YearStyleData[] = filteredProgramme.length > 0
    ? (() => {
        const yearStyleMap = new Map<string, Map<string, number>>();
        for (const p of filteredProgramme) {
          const year = p.date.slice(0, 4);
          const style = p.style || "Inconnu";
          const key = `${year}|${style}`;
          if (!yearStyleMap.has(year)) {
            yearStyleMap.set(year, new Map());
          }
          const styleMap = yearStyleMap.get(year)!;
          styleMap.set(style, (styleMap.get(style) || 0) + 1);
        }
        return [...yearStyleMap.entries()]
          .map(([label, styleMap]) => ({
            label,
            total: [...styleMap.values()].reduce((sum, s) => sum + s, 0),
            styles: [...styleMap.entries()].map(([style, value]) => ({ style, value })),
          }))
          .sort((a, b) => a.label.localeCompare(b.label));
      })()
    : concertsAnnee;
  
  const filteredConcertsJour = filteredProgramme.length > 0 
    ? [...new Map(filteredProgramme.map(p => [p.date, { label: p.date, value: filteredProgramme.filter(pp => pp.date === p.date).length }])).values()].sort((a, b) => b.value - a.value)
    : concertsJour;
  
  // Map groupe -> style pour colorer les barres
  const groupStyleMap = new Map<string, string>(
    filteredProgramme.length > 0
      ? [...new Set(filteredProgramme.map(p => p.nom_groupe))].map(name => [name, filteredProgramme.find(p => p.nom_groupe === name)!.style])
      : []
  );

  const filteredTopGroupes = filteredProgramme.length > 0
    ? [...new Map(filteredProgramme.map(p => [p.nom_groupe, { label: p.nom_groupe, value: filteredProgramme.filter(pp => pp.nom_groupe === p.nom_groupe).length }])).values()]
        .sort((a, b) => b.value - a.value).slice(0, 20)
    : topGroupes;

  const filteredRepartitions = filteredProgramme.length > 0 ? {
    styles: [...new Map(filteredProgramme.map(p => [p.style, { label: p.style, value: filteredProgramme.filter(pp => pp.style === p.style).length }])).values()].sort((a, b) => b.value - a.value),
    pays: [...new Map(filteredProgramme.map(p => [p.pays, { label: p.pays, value: filteredProgramme.filter(pp => pp.pays === p.pays).length }])).values()].sort((a, b) => b.value - a.value),
    notoriete: repartitions?.notoriete || [],
  } : repartitions;

  const filteredRecos = style.length > 0
    ? recos.filter((r) => style.includes(r.style1) && style.includes(r.style2))
    : recos;

  // Repartition des styles par pays pour la carte
  const countryStyleData = filteredProgramme.length > 0 ? (
    () => {
      const map = new Map<string, { label: string; styles: LabelValue[] }>();
      filteredProgramme.forEach((p) => {
        if (!map.has(p.pays)) {
          map.set(p.pays, { label: p.pays, styles: [] });
        }
        const entry = map.get(p.pays)!;
        const existing = entry.styles.find((s) => s.label === p.style);
        if (existing) {
          existing.value++;
        } else {
          entry.styles.push({ label: p.style, value: 1 });
        }
      });
      return Array.from(map.values());
    }
  )() : repartitions?.pays.map(p => ({ label: p.label, styles: [] })) || [];

  // Recalculer les KPIs en fonction des filtres
  const filteredKpis: Kpis = filteredProgramme.length > 0 ? {
    nb_concerts: filteredProgramme.length,
    nb_groupes: [...new Set(filteredProgramme.map(p => p.nom_groupe))].length,
    nb_scenes: [...new Set(filteredProgramme.map(p => p.scene))].length,
  } : kpis || { nb_concerts: 0, nb_groupes: 0, nb_scenes: 0 };

  if (error) {
    return <div className="p-10 text-center text-[#294EAA]">Erreur de chargement : {error}<br />
      Vérifiez que <code>npm run build</code> (étape snapshot de données) a bien été exécuté.</div>;
  }
  if (!kpis) return <div className="p-10 text-center text-white text-xl">Chargement en cours...</div>;

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#F5F5F5]">
      <header className="border-b border-[#2A2A2A] px-6 py-4 flex flex-wrap items-center gap-4 sticky top-0 bg-[#0A0A0A] z-10">
        <h1 className="text-xl font-black tracking-tight">
          <span className="text-[#294EAA]">HF</span>Bands — Hellfest Programmation &amp; Groupes
        </h1>
        <div className="flex gap-3 ml-auto flex-wrap text-xs">
          <FilterMultiSelect label="Style" values={style} options={styleOptions} onChange={setStyle} />
          <FilterMultiSelect label="Scène" values={scene} options={sceneOptions} onChange={setScene} />
          <FilterMultiSelect label="Date" values={date} options={dateOptions} onChange={setDate} />
          {(style.length > 0 || scene.length > 0 || date.length > 0) && (
            <button className="px-3 py-1.5 rounded border border-[#3A3A3A] hover:border-[#294EAA]"
              onClick={() => { setStyle([]); setScene([]); setDate([]); }}>Réinitialiser</button>
          )}
        </div>
      </header>

      <main className="p-6 space-y-6 max-w-[1400px] mx-auto">
        <KpiCards kpis={filteredKpis} mode={mode} />

        <RecoGraph recos={filteredRecos} programme={filteredProgramme} />

        <div className="grid gap-4 lg:grid-cols-2">
          <TimelineYear data={filteredConcertsAnnee} height={280} styles={[...new Set(filteredConcertsAnnee.flatMap((d) => d.styles.map((s) => s.style)))]} />
          <BarStat title="Top 20 groupes" data={filteredTopGroupes} vertical height={520} colorLabelKey styles={[...new Set([...groupStyleMap.values()])]} getColor={(label) => colorFor(groupStyleMap.get(label) || label)} />
        </div>

        {filteredRepartitions && (
          <div className="grid gap-4 md:grid-cols-2">
            <PieStat title="Répartition par style" data={filteredRepartitions.styles} height={260} />
            <WorldMap data={filteredRepartitions.pays} styleData={countryStyleData} height={300} />
          </div>
        )}

        <ProgramTable rows={filteredProgramme} filters={{ style, scene, date }} />
      </main>

      <footer className="px-6 py-4 text-[11px] text-[#8B8B8B] border-t border-[#2A2A2A]">
        HFBands — reproduction du dashboard Superset « Hellfest — Programmation &amp; Groupes » (chartes : reprod. Superset / charte Archi-Volt).
        <br />
        Créé par <span className="text-[#294EAA]">Archi-Volt</span> — v0.0.6 — <a href="/VERSIONS.md" className="text-[#294EAA] hover:underline">Historique des versions</a>
      </footer>
    </div>
  );
}

function FilterMultiSelect({ label, values, options, onChange }: {
  label: string; values: string[]; options: string[]; onChange: (v: string[]) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOption = (option: string, e: MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (values.includes(option)) {
      onChange(values.filter((v) => v !== option));
    } else {
      onChange([...values, option]);
    }
  };

  const toggleDropdown = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const handleClickOutside = () => setIsOpen(false);
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  const displayText = values.length === 0
    ? "Tous"
    : values.length === 1
      ? values[0]
      : `${values.length} sélectionnés`;

  return (
    <label className="flex items-center gap-2 text-[#B8B8B8] relative">
      {label}
      <button
        type="button"
        className="bg-[#141414] border border-[#3A3A3A] rounded px-2 py-1 text-[#F5F5F5] text-xs min-w-[100px] text-left flex items-center justify-between"
        onClick={toggleDropdown}
      >
        <span>{displayText}</span>
        <span className="ml-1">{isOpen ? "▲" : "▼"}</span>
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-[#141414] border border-[#3A3A3A] rounded shadow-lg z-50 max-h-[200px] overflow-y-auto">
          {options.map((o) => (
            <div
              key={o}
              className={`px-2 py-1 text-xs cursor-pointer hover:bg-[#1E1E1E] flex items-center gap-2 ${values.includes(o) ? "text-[#294EAA]" : "text-[#F5F5F5]"}`}
              onClick={(e) => toggleOption(o, e)}
            >
              <input
                type="checkbox"
                checked={values.includes(o)}
                onChange={() => {}}
                className="accent-[#294EAA]"
              />
              {o}
            </div>
          ))}
        </div>
      )}
    </label>
  );
}
