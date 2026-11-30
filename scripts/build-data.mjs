// Snapshot des données HFBands -> JSON statiques dans public/data/
// Usage : DATABASE_URL="postgresql://…" node scripts/build-data.mjs
// Sans DATABASE_URL (ou base injoignable) -> données de démonstration fictives.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "data");
const DATABASE_URL = process.env.DATABASE_URL || "";

const SQL = {
  concerts: `
    SELECT c.pk_num_id_concert AS id_concert, c.concert_date,
           c.concert_begintime AS heure_debut, c.concert_endtime AS heure_fin,
           b.pk_num_id_band AS id_band, b.txt_nameband AS nom_groupe,
           st.txt_namestyle AS style_principal, b.txt_detailedstyle AS style_detaille,
           sc.txt_scene_name AS scene, co.txt_name_fr_country AS pays,
           co.txt_code_2_country AS code_pays, n.txt_notoriety AS notoriete,
           EXTRACT(EPOCH FROM (c.concert_endtime - c.concert_begintime)) / 60.0 AS duree_minutes
    FROM public.hfbands_concert c
    LEFT JOIN public.hfbands_bands b ON b.pk_num_id_band = c.fk_num_id_band
    LEFT JOIN public.hfbands_scene sc ON sc.pk_num_id_scene = c.fk_num_id_scene
    LEFT JOIN public.hfbands_styles st ON st.pk_num_id_style = b.fk_num_id_style
    LEFT JOIN public.hfbands_country co ON co.pk_num_id_country = b.fk_num_id_country
    LEFT JOIN public.hfbands_notoriety n ON n.pk_num_id_notoriety = b.fk_num_id_notoriety
    ORDER BY c.concert_date, c.concert_begintime`,
  bands: `
    SELECT b.pk_num_id_band AS id_band, b.txt_nameband AS nom_groupe,
           b.txt_detailedstyle AS style_detaille, st.txt_namestyle AS style_principal,
           co.txt_name_fr_country AS pays, co.txt_code_2_country AS code_pays,
           n.txt_notoriety AS notoriete, b.txt_bio_band AS bio,
           COUNT(DISTINCT c.pk_num_id_concert) AS nb_concerts
    FROM public.hfbands_bands b
    LEFT JOIN public.hfbands_styles st ON st.pk_num_id_style = b.fk_num_id_style
    LEFT JOIN public.hfbands_country co ON co.pk_num_id_country = b.fk_num_id_country
    LEFT JOIN public.hfbands_notoriety n ON n.pk_num_id_notoriety = b.fk_num_id_notoriety
    LEFT JOIN public.hfbands_concert c ON c.fk_num_id_band = b.pk_num_id_band
    GROUP BY 1,2,3,4,5,6,7,8`,
  styles: `
    SELECT st.pk_num_id_style AS id_style, st.txt_namestyle AS style,
           p.txt_namestyle AS style_parent,
           COUNT(DISTINCT b.pk_num_id_band) AS nb_groupes
    FROM public.hfbands_styles st
    LEFT JOIN public.hfbands_stylelink sl ON sl.fk_enfant_num_id_style = st.pk_num_id_style
    LEFT JOIN public.hfbands_styles p ON p.pk_num_id_style = sl.fk_parent_num_id_style
    LEFT JOIN public.hfbands_bands b ON b.fk_num_id_style = st.pk_num_id_style
    GROUP BY 1,2,3`,
  recommandations: `SELECT band1, style1, band2, style2, relation
    FROM public.hfbands_view_bandrecommandation`,
};

function demoData() {
  const styles = ["Death Metal", "Black Metal", "Thrash Metal", "Hardcore", "Metalcore", "Doom", "Stoner", "Grindcore"];
  const pays = ["France", "USA", "Suède", "Norvège", "Allemagne", "Royaume-Uni"];
  const notorietes = ["Tête d'affiche", "Notoire", "Confirmé", "Émergent"];
  const scenes = ["Mainstage 1", "Mainstage 2", "Altar", "Temple", "Valley", "Warzone"];
  const prefixes = ["Abyssal", "Iron", "Crimson", "Hollow", "Storm", "Necro", "Void", "Ashen", "Grim", "Solar", "Frost", "Thunder"];
  const suffixes = ["Requiem", "Tempest", "Dominion", "Legion", "Cathedral", "Vortex", "Ember", "Serpent", "Monolith", "Gauntlet"];
  let seed = 42;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

  const bands = [];
  for (let i = 0; i < 60; i++) {
    const style = styles[Math.floor(rnd() * styles.length)];
    bands.push({
      id_band: i + 1,
      nom_groupe: `${prefixes[Math.floor(rnd() * prefixes.length)]} ${suffixes[Math.floor(rnd() * suffixes.length)]}`,
      style_principal: style, style_detaille: `${style} moderne`,
      pays: pays[Math.floor(rnd() * pays.length)], code_pays: "XX",
      notoriete: notorietes[Math.floor(rnd() * notorietes.length)],
    });
  }
  const concerts = []; let idc = 1;
  const jours = ["2026-06-18", "2026-06-19", "2026-06-20", "2026-06-21"];
  for (const jour of jours) {
    for (let h = 11; h <= 23; h++) {
      const scene = scenes[Math.floor(rnd() * scenes.length)];
      const b = bands[Math.floor(rnd() * bands.length)];
      concerts.push({
        id_concert: idc++, concert_date: jour,
        heure_debut: `${String(h).padStart(2, "0")}:${rnd() < 0.5 ? "00" : "30"}`,
        id_band: b.id_band, nom_groupe: b.nom_groupe, style_principal: b.style_principal,
        scene, pays: b.pays, notoriete: b.notoriete,
        duree_minutes: 45 + Math.floor(rnd() * 4) * 15,
      });
    }
  }
  const stylesAgg = styles.map((s, i) => ({
    id_style: i + 1, style: s, style_parent: null,
    nb_groupes: bands.filter((b) => b.style_principal === s).length,
  }));
  const recommandations = [];
  for (const b of bands) {
    const sameStyle = bands.filter((x) => x.style_principal === b.style_principal && x.id_band !== b.id_band);
    for (const target of sameStyle.slice(0, 2 + Math.floor(rnd() * 2))) {
      recommandations.push({ band1: b.nom_groupe, style1: b.style_principal, band2: target.nom_groupe, style2: target.style_principal, relation: "proximité stylistique" });
    }
  }
  return { concerts, bands, styles: stylesAgg, recommandations };
}

function count(arr) { return arr.length; }
function sum(arr, f) { return arr.reduce((acc, x) => acc + (Number(f(x)) || 0), 0); }
function groupCount(arr, key) {
  const m = new Map();
  for (const row of arr) {
    const k = row[key] || "N/A";
    m.set(k, (m.get(k) || 0) + 1);
  }
  return [...m.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

async function loadData() {
  if (DATABASE_URL) {
    try {
      const { default: pg } = await import("pg"); // chargé seulement si une base est ciblée
      const pool = new pg.Pool({ connectionString: DATABASE_URL, connectionTimeoutMillis: 8000 });
      const [concerts, bands, styles, recommandations] = await Promise.all(
        ["concerts", "bands", "styles", "recommandations"].map((k) => pool.query(SQL[k]).then((r) => r.rows))
      );
      await pool.end();
      return { mode: "database", concerts, bands, styles, recommandations };
    } catch (err) {
      console.warn(`[build-data] Base injoignable (${err.message}). Bascule en mode démo.`);
    }
  }
  return { mode: "demo", ...demoData() };
}

const { mode, concerts, bands, styles, recommandations } = await loadData();

const kpis = {
  nb_concerts: count(concerts),
  nb_groupes: count(bands),
  duree_moyenne: count(concerts) ? Math.round((sum(concerts, (c) => c.duree_minutes) / count(concerts)) * 10) / 10 : 0,
  nb_scenes: new Set(concerts.map((c) => c.scene)).size,
};
const byBand = groupCount(concerts, "nom_groupe");
const noto = new Map(bands.map((b) => [b.nom_groupe, b.notoriete]));
const scenes = [...new Set(concerts.map((c) => c.scene))].sort();
const heures = [...new Set(concerts.map((c) => String(c.heure_debut).slice(0, 2)))].sort();

mkdirSync(OUT, { recursive: true });
const files = {
  "kpis.json": kpis,
  "mode.json": { mode },
  "concerts-jour.json": groupCount(concerts, "concert_date").sort((a, b) => a.label.localeCompare(b.label)),
  "top-groupes.json": byBand.slice(0, 20).map((x) => ({ ...x, notoriete: noto.get(x.label) || "" })),
  "repartitions.json": {
    styles: groupCount(bands, "style_principal"),
    pays: groupCount(bands, "pays"),
    notoriete: groupCount(bands, "notoriete"),
  },
  "charge-scenes.json": {
    scenes, heures,
    grid: heures.map((h) => ({
      heure: `${h}h`,
      values: scenes.map((s) => count(concerts.filter((c) => c.scene === s && String(c.heure_debut).slice(0, 2) === h))),
    })),
  },
  "styles.json": styles,
  "recommandations.json": recommandations,
  "programmation.json": concerts.map((c) => ({
    date: String(c.concert_date).slice(0, 10),
    heure: String(c.heure_debut).slice(0, 5),
    scene: c.scene, nom_groupe: c.nom_groupe, style: c.style_principal,
    pays: c.pays, notoriete: c.notoriete,
    duree: Math.round(Number(c.duree_minutes) || 0),
  })),
};
for (const [name, data] of Object.entries(files)) {
  writeFileSync(join(OUT, name), JSON.stringify(data));
}
console.log(`[build-data] ${Object.keys(files).length} fichiers JSON écrits dans public/data/ (mode: ${mode})`);
