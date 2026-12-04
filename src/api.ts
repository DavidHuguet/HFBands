export interface Kpis {
  nb_concerts: number;
  nb_groupes: number;
  nb_scenes: number;
}
export interface LabelValue {
  label: string;
  value: number;
  notoriete?: string;
  style?: string;
}
export interface YearStyleData {
  label: string;
  total: number;
  styles: { style: string; value: number }[];
}
export interface Repartitions {
  styles: LabelValue[];
  pays: LabelValue[];
  notoriete: LabelValue[];
}
export interface ChargeScenes {
  scenes: string[];
  heures: string[];
  grid: { heure: string; values: number[] }[];
}
export interface StyleRow {
  id_style: number;
  style: string;
  style_parent: string | null;
  nb_groupes: number;
}
export interface Reco {
  band1: string;
  style1: string;
  band2: string;
  style2: string;
  relation: string;
}
export interface ProgrammeRow {
  date: string;
  scene: string;
  nom_groupe: string;
  style: string;
  pays: string;
}

async function get<T>(name: string): Promise<T> {
  const res = await fetch(`/data/${name}.json`);
  if (!res.ok) throw new Error(`Chargement data/${name}.json : ${res.status}`);
  return res.json() as Promise<T>;
}

export const api = {
  mode: () => get<{ mode: string }>("mode"),
  kpis: () => get<Kpis>("kpis"),
  concertsJour: () => get<LabelValue[]>("concerts-jour"),
  concertsAnnee: () => get<YearStyleData[]>("concerts-annee"),
  topGroupes: () => get<LabelValue[]>("top-groupes"),
  repartitions: () => get<Repartitions>("repartitions"),
  chargeScenes: () => get<ChargeScenes>("charge-scenes"),
  styles: () => get<StyleRow[]>("styles"),
  recommandations: () => get<Reco[]>("recommandations"),
  programmation: () => get<ProgrammeRow[]>("programmation"),
};
