// Snapshot des données HFBands -> JSON statiques dans public/data/
// Usage : node scripts/build-data.mjs
//    - Utilise data-preparation/db_config.py pour la connexion PostgreSQL
//    - Si pas de config trouvée -> données de démonstration fictives.
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "public", "data");

// Charger la configuration depuis db_config.py ou utiliser une config hardcodée
function loadDbConfig() {
  // Essayons d'abord de lire db_config.py
  const configPath = join(ROOT, "data-preparation", "db_config.py");
  if (existsSync(configPath)) {
    try {
      const content = readFileSync(configPath, "utf-8");
      
      // Extraire les valeurs de DB_CONFIG avec regex
      // Gère à la fois les chaînes entre guillemets et les nombres
      const extractValue = (key, isNumber = false) => {
        // Essayer avec chaîne entre guillemets
        let match = content.match(new RegExp(`['"]${key}['"]:\\s*['"]([^'"]+)['"]`, "i"));
        if (match) return match[1];
        
        // Essayer avec nombre (sans guillemets)
        if (isNumber) {
          match = content.match(new RegExp(`['"]${key}['"]:\\s*(\\d+)`, "i"));
          if (match) return match[1];
        }
        
        return null;
      };
      
      const host = extractValue("host");
      const database = extractValue("database");
      const user = extractValue("user");
      const password = extractValue("password");
      const port = extractValue("port", true);
      
      if (!host || !database || !user || !password || !port) {
        console.warn("[build-data] Configuration incomplète dans db_config.py");
        console.warn(`  host=${host}, database=${database}, user=${user}, port=${port}`);
        return null;
      }
      
      console.log(`[build-data] Config lue depuis db_config.py: ${host}:${port}/${database}`);
      
      // Retourner un objet de configuration pour pg.Pool()
      return {
        host: host,
        database: database,
        user: user,
        password: password,
        port: parseInt(port, 10),
      };
    } catch (err) {
      console.warn(`[build-data] Erreur lors de la lecture de db_config.py: ${err.message}`);
      return null;
    }
  }
  
  // Si db_config.py n'existe pas, retourne null
  return null;
}

// Configuration hardcodée en fallback (au cas où la lecture échoue)
const HARDCODED_CONFIG = {
  host: '51.159.207.218',
  database: 'hfbands',
  user: 'adminarchivolt',
  password: 'qGhLB@C!h4k!rLeN',
  port: 3205,
};

const DB_CONFIG = process.env.DATABASE_URL 
  ? { connectionString: process.env.DATABASE_URL }
  : loadDbConfig() 
  || HARDCODED_CONFIG;

const SQL = {
  concerts: `
    SELECT c.pk_num_id_concert AS id_concert, c.concert_date,
           c.concert_begintime AS heure_debut, c.concert_endtime AS heure_fin,
           b.pk_num_id_band AS id_band, b.txt_nameband AS nom_groupe,
           COALESCE(st.txt_namestyle, b.txt_detailedstyle, 'Inconnu') AS style_principal,
           COALESCE(b.txt_detailedstyle, 'Inconnu') AS style_detaille,
           COALESCE(sc.txt_scene_name, 'Inconnu') AS scene,
           COALESCE(co.txt_name_fr_country, 'Inconnu') AS pays,
           co.txt_code_2_country AS code_pays
    FROM public.hfbands_concert c
    LEFT JOIN public.hfbands_bands b ON b.pk_num_id_band = c.fk_num_id_band
    LEFT JOIN public.hfbands_scene sc ON sc.pk_num_id_scene = c.fk_num_id_scene
    LEFT JOIN public.hfbands_styles st ON st.pk_num_id_style = b.fk_num_id_style
    LEFT JOIN public.hfbands_country co ON co.pk_num_id_country = b.fk_num_id_country
    ORDER BY c.concert_date, c.concert_begintime`,
  bands: `
    SELECT b.pk_num_id_band AS id_band, b.txt_nameband AS nom_groupe,
           COALESCE(b.txt_detailedstyle, 'Inconnu') AS style_detaille,
           COALESCE(st.txt_namestyle, 'Inconnu') AS style_principal,
           COALESCE(co.txt_name_fr_country, 'Inconnu') AS pays,
           co.txt_code_2_country AS code_pays,
           b.txt_bio_band AS bio,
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
  recommandations: `SELECT 
    COALESCE(band1, 'Inconnu') AS band1,
    COALESCE(style1, 'Inconnu') AS style1,
    COALESCE(band2, 'Inconnu') AS band2,
    COALESCE(style2, 'Inconnu') AS style2,
    relation
    FROM public.hfbands_view_bandrecommandation`,
};

function demoData() {
  const styles = ["Death Metal", "Black Metal", "Thrash Metal", "Hardcore", "Metalcore", "Doom", "Stoner", "Grindcore"];
  const pays = ["France", "USA", "Suède", "Norvège", "Allemagne", "Royaume-Uni"];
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
        scene, pays: b.pays,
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
function groupCount(arr, key) {
  const m = new Map();
  for (const row of arr) {
    const k = row[key] || "N/A";
    const label = k === null ? "N/A" : k;
    m.set(label, (m.get(label) || 0) + 1);
  }
  return [...m.entries()].map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
}

async function loadData() {
  if (DB_CONFIG) {
    try {
      const { default: pg } = await import("pg"); // chargé seulement si une base est ciblée
      const pool = new pg.Pool({ ...DB_CONFIG, connectionTimeoutMillis: 8000 });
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

// Extraire les scènes et heures avant de calculer les KPIs
const scenes = [...new Set(concerts.map((c) => c.scene).filter(s => s !== null))].sort();
const heures = [...new Set(concerts.map((c) => c.heure_debut ? String(c.heure_debut).slice(0, 2) : null).filter(h => h !== null))].sort();
const byBand = groupCount(concerts, "nom_groupe");

const kpis = {
  nb_concerts: count(concerts),
  nb_groupes: count(bands),
  nb_scenes: scenes.length,
};

mkdirSync(OUT, { recursive: true });
const files = {
  "kpis.json": kpis,
  "mode.json": { mode },
  "concerts-jour.json": groupCount(concerts, "concert_date").sort((a, b) => a.label.localeCompare(b.label)),
  "top-groupes.json": byBand.slice(0, 20),
  "repartitions.json": {
    styles: groupCount(bands, "style_principal"),
    pays: groupCount(bands, "pays"),
  },
  "charge-scenes.json": {
    scenes, heures,
    grid: heures.map((h) => ({
      heure: `${h}h`,
      values: scenes.map((s) => count(concerts.filter((c) => c.scene === s && (c.heure_debut ? String(c.heure_debut).slice(0, 2) : null) === h))),
    })),
  },
  "styles.json": styles,
  "recommandations.json": recommandations,
  "programmation.json": concerts.map((c) => ({
    date: String(c.concert_date).slice(0, 10),
    scene: c.scene || "Inconnu", 
    nom_groupe: c.nom_groupe, 
    style: c.style_principal || c.style_detaille || "Inconnu",
    pays: c.pays || "Inconnu",
  })),
};
for (const [name, data] of Object.entries(files)) {
  writeFileSync(join(OUT, name), JSON.stringify(data));
}
console.log(`[build-data] ${Object.keys(files).length} fichiers JSON écrits dans public/data/ (mode: ${mode})`);
