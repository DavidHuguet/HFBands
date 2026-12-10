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
# Installer les dépendances Node.js
npm install

# Installer les dépendances Python (pour le chargement des données)
pip install psycopg2-binary
```

### Exécution locale

```bash
# Charger les données depuis PostgreSQL vers public/data/
./load-data.sh

# Démarrer le serveur de développement
./start-dashboard.sh

# Ou exécuter tout en une fois (charge les données + démarre le dashboard)
./test.sh
```

### Build pour production

```bash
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
│   └── data/              # Données JSON (générées par generate_data.py)
├── data-preparation/
│   ├── generate_data.py   # Génération des données depuis PostgreSQL
│   └── db_config.py       # Configuration de la base de données
├── load-data.sh           # Charge les données depuis PostgreSQL
├── start-dashboard.sh     # Démarre le serveur Vite
├── test.sh                # Exécute load-data + start-dashboard
├── deploy.sh              # Déploie sur Scaleway S3
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.cjs
└── postcss.config.cjs
```

---

## 📦 **Données**

### Sources

- **Mode production** : Données réelles depuis une base **PostgreSQL** (1 739 groupes, 3 076 concerts)
- **Mode démo** : Données fictives générées automatiquement (60 groupes, concerts sur 7 années)

### Architecture

Le dashboard **ne se connecte pas directement à la base de données**. Il charge uniquement les fichiers JSON locaux depuis `public/data/`.

### Génération des données

Les données sont récupérées depuis PostgreSQL par le script Python `data-preparation/generate_data.py` et stockées dans `public/data/` :

- `kpis.json` – Indicateurs clés (nb_concerts: 3076, nb_groupes: 1739, nb_scenes: 6)
- `mode.json` – Mode (demo ou production)
- `concerts-jour.json` – Concerts par jour (Vendredi, Samedi, Dimanche)
- `concerts-annee.json` – Concerts par année
- `top-groupes.json` – Top 20 groupes les plus fréquents
- `repartitions.json` – Répartitions (233 styles, 45 pays)
- `charge-scenes.json` – Charge des 6 scènes par heure
- `styles.json` – Liste des 233 styles musicaux
- `recommandations.json` – 63 451 recommandations de groupes
- `programmation.json` – Programmation complète (3 076 concerts)

### Exécution

```bash
# Charger les données depuis PostgreSQL (nécessite db_config.py)
./load-data.sh

# ou directement
python3 data-preparation/generate_data.py
```

### Configuration de la base de données

Créez un fichier `data-preparation/db_config.py` avec vos identifiants :

```python
DB_CONFIG = {
    'host': 'votre-serveur',
    'database': 'hfbands',
    'user': 'votre-utilisateur',
    'password': 'votre-mot-de-passe',
    'port': 5432
}
```

---

## 🎵 **Styles Musicaux**

**233 styles** disponibles dans les données, dont :

- **Top 10** : Hard Rock (102 groupes), Metalcore (82), Black Metal (80), Death Metal (71), Heavy Metal (61), Thrash Metal (53), Hardcore Punk (50), Alternative Metal (47), Punk Rock (45), Progressive Metal (43)
- **Autres notables** : Doom Metal, Stoner Rock, Power Metal, Folk Metal, Industrial Metal, Nu Metal, Gothic Metal, Symphonic Metal
- **Variantes** : Technical Death Metal, Melodic Death Metal, Blackened Death Metal, etc.

Consultez `public/data/styles.json` pour la liste complète.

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
