# HFBands – Dashboard Hellfest

> **Reproduction du dashboard Superset « Hellfest – Programmation & Groupes »**

Un tableau de bord interactif pour explorer les données du Hellfest : groupes, styles musicaux, scènes, programmation par année, et recommandations de groupes.

---

## 📖 **À propos**

HFBands est une application web conçue pour visualiser et analyser les données du festival **Hellfest**. Elle propose :

- **Statistiques** : Nombre de concerts, groupes, scènes
- **Graphiques interactifs** : Répartition par style, par pays, par année
- **Recommandations** : Système de recommandation de groupes basés sur les styles musicaux
- **Filtrage dynamique** : Filtrez par style, scène et année pour une analyse personnalisée
- **Carte du monde** : Visualisation géographique des pays participants

---

## 🚀 **Déploiement**

### Prérequis

- Node.js **v18+** (recommandé pour Tailwind CSS)
- npm ou yarn
- AWS CLI (pour le déploiement sur Scaleway S3)
- Un bucket Scaleway S3 configuré

### Installation

```bash
# Installer les dépendances
npm install

# Générer les données (mode démo si pas de base de données)
npm run build

# Lancer en local (développement)
npm run dev

# Build pour production
npm run build
```

### Déploiement sur Scaleway S3

```bash
# Déployer (version complète)
./deploy.sh

# Déployer une version spécifique
./deploy.sh hfbands v1
./deploy.sh hfbands v2

# Déployer la version complète
./deploy.sh hfbands all
```

### Configuration AWS

Le script `deploy.sh` utilise le profil **"scaleway"** par défaut. Pour le configurer :

```bash
aws configure --profile scaleway
```

---

## 📊 **Fonctionnalités**

### 🎯 **Indicateurs Clés**

- Nombre total de concerts
- Nombre de groupes
- Nombre de scènes
- Durée moyenne des concerts

### 📈 **Visualisations**

| Visuel | Description |
|--------|-------------|
| **Recommandations de groupes** | Graphique en réseau montrant les groupes recommandés par style |
| **Concerts par année** | Frise temporelle des concerts par année (2020-2026) |
| **Top 20 groupes** | Classement des groupes les plus fréquents |
| **Répartition par style** | Diagramme circulaire des styles musicaux |
| **Répartition par pays** | Carte du monde avec les pays participants |
| **Programmation** | Tableau détaillé de tous les concerts |

### 🎛️ **Filtres**

- **Style** : Filtrez par style musical (Death Metal, Black Metal, Thrash Metal, etc.)
- **Scène** : Filtrez par scène (Mainstage 1, Mainstage 2, Altar, etc.)
- **Année** : Filtrez par année (2020-2026)
- **Sélection multiple** : Possibilité de sélectionner plusieurs valeurs dans chaque filtre

---

## 🎨 **Design**

- **Charte graphique** : Basée sur le bleu #294EAA (Archi-Volt)
- **Thème sombre** : Fond noir (#0A0A0A) avec accents bleus
- **Responsive** : Adapté aux écrans desktop et tablettes
- **Cohérence visuelle** : Même légende des couleurs pour tous les graphiques

---

## 🛠 **Technologies**

| Technologie | Version | Usage |
|-------------|---------|-------|
| React | 18+ | Framework principal |
| TypeScript | 5.x | Typage fort |
| Vite | 4.x | Bundler |
| Tailwind CSS | 3.x | Styling |
| Recharts | latest | Graphiques |
| react-simple-maps | latest | Carte du monde |
| d3-force | latest | Graphique de réseau |

---

## 📁 **Structure du projet**

```
HFBands/
├── src/
│   ├── api.ts              # Définition des types et appels API
│   ├── App.tsx             # Composant principal
│   ├── index.css           # Styles globaux (Tailwind)
│   ├── theme.ts            # Palette de couleurs
│   └── components/
│       ├── KpiCards.tsx    # Cartes des indicateurs
│       ├── Stats.tsx       # Graphiques statistiques (BarStat, PieStat, Card)
│       ├── TimelineYear.tsx # Frise temporelle par année
│       ├── RecoGraph.tsx   # Graphique de recommandations
│       ├── WorldMap.tsx    # Carte du monde
│       └── ProgramTable.tsx # Tableau de programmation
├── public/
│   └── data/              # Données JSON (générées par build-data.mjs)
├── scripts/
│   └── build-data.mjs     # Génération des données
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.cjs
├── postcss.config.cjs
├── deploy.sh             # Script de déploiement
└── README.md
```

---

## 📦 **Données**

### Sources

- **Mode démo** : Données fictives générées automatiquement (60 groupes, concerts sur 7 années)
- **Mode base de données** : Connexion à une base PostgreSQL (si `DATABASE_URL` est défini)

### Génération

Les données sont générées par `scripts/build-data.mjs` et stockées dans `public/data/` :

- `kpis.json` – Indicateurs clés
- `mode.json` – Mode (demo ou database)
- `concerts-jour.json` – Concerts par jour
- `concerts-annee.json` – Concerts par année
- `top-groupes.json` – Top 20 groupes
- `repartitions.json` – Répartitions (styles, pays, notoriété)
- `charge-scenes.json` – Charge des scènes
- `styles.json` – Hiérarchie des styles
- `recommandations.json` – Recommandations de groupes
- `programmation.json` – Programmation complète

### Exécution

```bash
# Générer les données (automatique lors du build)
node scripts/build-data.mjs

# Avec une base de données PostgreSQL
DATABASE_URL="postgresql://user:pass@host:port/db" node scripts/build-data.mjs
```

---

## 🎵 **Styles Musicaux**

Les styles disponibles dans les données :

- Black Metal
- Death Metal
- Thrash Metal
- Hardcore
- Metalcore
- Doom
- Stoner
- Grindcore

---

## 👥 **Crédits**

- **Développement** : Archi-Volt
- **Inspiration** : Dashboard Superset original "Hellfest – Programmation & Groupes"
- **Charte graphique** : Archi-Volt (bleu #294EAA)

---

## 📧 **Contact**

Pour toute question ou demande concernant ce projet : **contact@archi-volt.eu**

---

## 📜 **Licence**

Ce projet est une reproduction non commerciale à but éducatif et démonstratif.
Toutes les marques et données liées au Hellfest sont la propriété de leurs ayants droit respectifs.

---

## 🔗 **Liens**

- [Hellfest Official Website](https://www.hellfest.fr)
- [Superset](https://superset.apache.org) – Outil d'origine
