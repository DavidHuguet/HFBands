# HFBands App — Hellfest : Programmation & Groupes (variante 100% statique, hébergeable S3)

Application React reproduisant le dashboard Superset « Hellfest — Programmation & Groupes » (projet HFBands), **entièrement statique** : les données sont extraites de PostgreSQL à la construction et servies en JSON.

## Contenu

- 4 KPI : concerts, groupes, durée moyenne, scènes
- Concerts par jour (barres)
- Top 20 groupes (barres horizontales, charte Hellfest)
- Répartitions style / pays / notoriété (donuts)
- Charge des scènes (heatmap heure × scène)
- Hiérarchie des styles (clic = filtre par style)
- Table de programmation paginée
- Graphe de recommandations `hfbands_reco` (réseau force-directed, source `hfbands_view_bandrecommandation` : band1 → band2, couleur par style, surlignage au clic, zoom molette, drag)
- Filtres globaux : Style, Scène, Date

## Prérequis

- Node.js ≥ 20 (idéalement 22 LTS)

## Pipeline de données (snapshot)

`scripts/build-data.mjs` interroge PostgreSQL et écrit `public/data/*.json` :

```bash
npm install
DATABASE_URL="postgresql://superset:VOTRE_MOT_DE_PASSE@51.159.207.218:3205/hfbands" npm run data
```

> Sans `DATABASE_URL` (ou base injoignable), le script bascule en **mode démo**
> (données fictives d'illustration). Le bandeau sous les KPI précise la source.
> Aucune donnée ni mot de passe ne finit dans le navigateur : la connexion reste côté build.

## Développement

```bash
npm run dev        # http://localhost:5173 (lit public/data, pas de serveur API)
npm run build      # snapshot + tsc + vite build -> dist/
npm run preview    # sert dist/ en local pour vérifier le rendu final
```

## Déploiement Scaleway (Bucket Website)

1. `npm run build` → héberger le **contenu de `dist/`** (index.html à la racine, `data/` et `assets/` intacts ; `error.html` fourni)
2. Upload : console Scaleway (Object Storage → bucket → glisser-déposer) ou CLI :
   `aws s3 sync dist/ s3://NOM_BUCKET --endpoint-url https://s3.fr-par.scw.cloud --profile scaleway`
3. Settings → **Enable bucket website** : index `index.html`, error `error.html`
   → URL `http://NOM_BUCKET.s3-website.fr-par.scw.cloud/`
   (l'URL de stockage `NOM_BUCKET.s3.fr-par.scw.cloud` répond toujours `AccessDenied` : c'est le mauvais endpoint)
4. Domaine perso : CNAME `app` → `NOM_BUCKET.s3-website.fr-par.scw.cloud`
5. HTTPS : le Bucket Website ne sert que du HTTP ; ajouter **Edge Services Scaleway** (CDN + SSL auto, ~1-2 €/mois) avant de partager le lien

## Mise à jour des données

Relancer `DATABASE_URL=… npm run data` puis rebuild + sync du bucket (à automatiser dans une tâche planifiée ou une CI).

## Notes

- Architecture : SPA Vite + React 18 + TypeScript strict + Tailwind v4, Recharts pour les graphiques, d3-force pour le graphe de recommandations.
- Git : `git init` ; `node_modules/`, `dist/`, `.env` sont ignorés. Ne jamais committer `DATABASE_URL`.
