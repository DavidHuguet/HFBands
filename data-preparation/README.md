# Data Preparation - HFBands

Ce répertoire contient les outils pour récupérer, transformer et générer les données du dashboard HFBands depuis une **base de données PostgreSQL**.

**Version actuelle** : v0.0.7 - Connexion PostgreSQL et architecture JSON locale

---

## Structure

```
data-preparation/
├── generate_data.py           # Script Python pour l'exécution automatique
├── db_config.py               # Fichier de configuration (à créer)
└── README.md                  # Ce fichier
```

---

## Prérequis

### Base de données PostgreSQL

Le script nécessite une base de données PostgreSQL avec les tables suivantes :

**Tables attendues:**
- `hfbands_bands` : Liste des groupes
- `hfbands_concert` : Concerts avec dates
- `hfbands_country` : Pays des groupes
- `hfbands_styles` : Styles musicaux
- `hfbands_view_bandrecommandation` : Vue pour les recommandations

**Statistiques actuelles (10/12/2024):**
- 1 739 groupes
- 3 076 concerts
- 63 451 recommandations
- 233 styles musicaux
- 45 pays
- 6 scènes

### Dépendances Python

```bash
# Installer psycopg2 pour PostgreSQL
pip install psycopg2-binary
```

---

## Configuration

### 1. Créer le fichier de configuration

Copier et modifier `db_config.py` avec vos identifiants PostgreSQL :

```python
# db_config.py
DB_CONFIG = {
    'host': 'votre_serveur_postgres',
    'database': 'hfbands',
    'user': 'votre_utilisateur',
    'password': 'votre_mot_de_passe',
    'port': 5432
}
```

> ⚠️ **Ne pas committer ce fichier** avec des identifiants réels dans le dépôt.

---

## Utilisation

### Avec le script Python (recommandé)

```bash
# Exécuter avec PostgreSQL (nécessite db_config.py)
cd /home/david-archi-volt/Code/HFBands
python3 data-preparation/generate_data.py
```

### Avec le script Bash

```bash
# Depuis la racine du projet
./load-data.sh
```

---

## Fichiers générés

Les données sont générées dans deux répertoires :

1. **`/public/data/`** - Fichiers JSON utilisés par l'application (v0.0.7)
   - `programmation.json` - **3 076 concerts** avec date, scène, groupe, style, pays
   - `repartitions.json` - Répartition par **233 styles** et **45 pays**
   - `top-groupes.json` - Top 20 groupes avec le nombre de concerts
   - `styles.json` - Liste des **233 styles** musicaux
   - `recommandations.json` - **63 451 recommandations** de groupes
   - `concerts-annee.json` - Concerts par année
   - `concerts-jour.json` - Concerts par jour (Vendredi, Samedi, Dimanche)
   - `kpis.json` - Indicateurs clés (nb_concerts, nb_groupes, nb_scenes)
   - `charge-scenes.json` - Charge des 6 scènes par heure
   - `mode.json` - Mode ("production")

2. **`/dist/data/test/`** - Archive des anciens fichiers JSON (avec timestamp)

---

## Fonctionnement

### 1. Connexion à PostgreSQL

Le script se connecte à la base de données et exécute plusieurs requêtes :

**Groupes et concerts:**
```sql
-- Récupère les groupes
SELECT b.txt_nameband, COALESCE(c.txt_name_fr_country, 'Inconnu'), 
       COALESCE(s.txt_namestyle, 'Inconnu')
FROM hfbands_bands b
LEFT JOIN hfbands_country c ON b.fk_num_id_country = c.pk_num_id_country
LEFT JOIN hfbands_styles s ON b.fk_num_id_style = s.pk_num_id_style

-- Récupère les concerts
SELECT b.txt_nameband, COALESCE(c.txt_name_fr_country, 'Inconnu'),
       COALESCE(s.txt_namestyle, 'Inconnu'), co.concert_date
FROM hfbands_concert co
JOIN hfbands_bands b ON co.fk_num_id_band = b.pk_num_id_band
LEFT JOIN hfbands_country c ON b.fk_num_id_country = c.pk_num_id_country
LEFT JOIN hfbands_styles s ON b.fk_num_id_style = s.pk_num_id_style
```

**Recommandations:**
```sql
SELECT band1, COALESCE(style1, 'Inconnu') as style1,
       band2, COALESCE(style2, 'Inconnu') as style2, relation
FROM hfbands_view_bandrecommandation
```

### 2. Normalisation des données

- Gestion des **NULL** via `COALESCE` pour éviter les erreurs `label is undefined`
- Dates au format ISO (YYYY-MM-DD)
- Styles normalisés (233 uniques)

### 3. Génération des JSON

Le script génère tous les fichiers nécessaires pour le dashboard avec les **bonnes structures** attendues par le frontend TypeScript.

### 4. Archivage

Les anciens fichiers sont automatiquement archivés dans `/dist/data/test/` avec un timestamp.

---

## Roadmap

- [x] Connexion à PostgreSQL implémentée
- [x] Génération complète des JSON
- [x] Archivage des anciens fichiers
- [x] Gestion des NULL dans les styles
- [x] Architecture découplée (JSON locaux)
- [ ] Intégration continue (CI/CD)
- [ ] Mise à jour automatique périodique

---

## Dépannage

### Erreur de connexion PostgreSQL

Vérifier :
1. Le fichier `db_config.py` existe et contient les bons identifiants
2. Le serveur PostgreSQL est accessible
3. L'utilisateur a les droits de lecture sur les tables

### psycopg2 non installé

```bash
pip install psycopg2-binary
```

### Erreur "label is undefined"

Cela vient de NULL dans les styles. Le script utilise maintenant `COALESCE` pour remplacer les NULL par 'Inconnu'.

---

## Auteurs

Créé par Archi-Volt - contact@archi-volt.eu

## Licence

Ce code fait partie du projet HFBands - Dashboard de visualisation des données du Hellfest.