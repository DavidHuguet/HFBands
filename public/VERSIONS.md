# Historique des versions - HFBands

> Suivi des modifications et evolutions du dashboard HFBands

---

## Versions

### v0.0.1 - Version initiale (Work in Progress)

**Date** : 2024-11-30  
**Etat** : En developpement  

#### Fonctionnalites initiales

- [x] Chargement des donnees depuis des fichiers JSON
- [x] Affichage des indicateurs cles (KPIs)
- [x] Graphique "Concerts par jour"
- [x] Graphique "Top 20 groupes"
- [x] Repartition par style (PieChart)
- [x] Repartition par pays (PieChart)
- [x] Repartition par notoriete (PieStat)
- [x] Tableau de programmation
- [x] Script de deploiement Scaleway S3

---

### v0.0.2 - Ameliorations de base

**Date** : 2024-11-30  

#### Modifications

- [x] Suppression de l'indicateur "Duree moyenne"
- [x] Suppression du visuel "Charge des scenes (heure x scene)"
- [x] Suppression du visuel "Hierarchie des styles"
- [x] Suppression de l'indicateur "Duree moyenne" dans KpiCards
- [x] Suppression des colonnes "Heure" et "Duree" dans le tableau de programmation

#### Nouvelles fonctionnalites

- [x] Remplacement de "Concerts par jour" par "Concerts par annee" avec frise temporelle
- [x] Ajout de la carte du monde pour "Repartition par pays"
- [x] Reorganisation des visuels (Recommandations de groupes en premier)

---

### v0.0.3 - Filtrage et interactions

**Date** : 2024-11-30  

#### Fonctionnalites de filtrage

- [x] Ajout de filtres Style, Scene, Date
- [x] Application des filtres a tous les visuels
- [x] Mise a jour dynamique des KPIs selon les filtres
- [x] Bouton de reinitialisation des filtres

#### Carte amelioree

- [x] Correction des problemes d'affichage de la carte
- [x] Palette de couleurs en bleu (294EAA base)
- [x] Gestion des codes pays ISO_A2 et ISO_A3
- [x] Legende des pays avec compteurs

---

### v0.0.4 - Selection multiple et coherence

**Date** : 2024-11-30  

#### Selection multiple

- [x] Selection de plusieurs valeurs dans chaque filtre
- [x] Menu deroulant avec checkboxes pour une meilleure UX
- [x] Affichage du nombre d'elements selectionnes

#### Charte graphique unifiee

- [x] Passage de toutes les couleurs en bleu (294EAA)
- [x] Remplacement du rouge E31C23 par le bleu dans tous les composants
- [x] Remplacement de l'orange FF6A13 par le bleu dans tous les composants
- [x] Legende des styles ajoutee a "Concerts par annee" et "Top 20 groupes"
- [x] Correction des couleurs dans HeatmapScene (remplacement du rouge par le bleu)

#### Ameliorations des visuels

- [x] Points dans "Recommandations de groupes" proportionnels au nombre de concerts
- [x] Message clair dans "Programmation" quand aucun concert ne correspond
- [x] Correction de la hauteur de la carte pour eviter le debordement

---

### v0.0.5 - Finalisation et documentation

**Date** : 2024-11-30  

#### Corrections finales

- [x] Ajout de la mention "Cree par Archi-Volt" dans le footer
- [x] Ajout d'un lien vers VERSIONS.md dans le footer
- [x] Suppression de "Repartition par notoriete"
- [x] Evolution de la palette de couleurs pour la carte
- [x] Ajout du contact email: contact@archi-volt.eu dans README.md
- [x] Suppression de la colonne "Notoriete" dans le tableau Programmation
- [x] Suppression de la colonne "Duree" dans le tableau Programmation
- [x] Suppression de l'indicateur "Duree moyenne" des KPIs
- [x] Creation du script test.sh pour execution locale

#### Ameliorations des visuels

- [x] Ajout de la legende des couleurs dans "Concerts par annee" et "Top 20 groupes"
- [x] Utilisation de la meme palette de couleurs que le graphe de recommandations
- [x] Application des filtres sur "Concerts par annee" et "Top 20 groupes"

#### Documentation

- [x] Ajout de README.md avec :
  - Description du projet
  - Instructions de deploiement
  - Structure du projet
  - Technologies utilisees
- [x] Ajout de VERSIONS.md pour l'historique

---

### v0.0.6 - Pie charts par pays et legendes

**Date** : 2024-12-09  

#### Nouvelles fonctionnalites

- [x] Affichage de pie charts sur la carte REPARTITION PAR PAYS avec la repartition des styles par pays
- [x] Legende des styles sous la carte
- [x] Bouton plein ecran sur la carte
- [x] Zoom ameliore (scale: 150) sur la carte
- [x] Colorisation du style dans le tableau Programmation

#### Corrections

- [x] BUG001 REPARTITION PAR PAYS - Affichage de la carte des pays des groupes selectionnes corrige
- [x] BUG004 PROGRAMMATION - Affichage du nom de la scene en blanc et du style colore
- [x] Correction de la structure JSX dans WorldMap.tsx

---

### v0.0.7 - Connexion PostgreSQL et architecture JSON locale

**Date** : 2024-12-10  

#### Nouvelle architecture

- [x] **Script Python `generate_data.py`** : Récupère les données directement depuis PostgreSQL et génère les fichiers JSON
- [x] **3 scripts Bash distincts** :
  - `load-data.sh` : Charge les données depuis PostgreSQL vers `public/data/`
  - `start-dashboard.sh` : Démarre le serveur de développement Vite
  - `test.sh` : Exécute `load-data.sh` + `start-dashboard.sh` pour un test complet
- [x] **Architecture découplée** : Dashboard charge uniquement les fichiers JSON locaux, pas de connexion directe à la base

#### Données réelles

- [x] **1 739 groupes** chargés depuis la base PostgreSQL
- [x] **3 076 concerts** avec dates, scènes, styles et pays
- [x] **63 451 recommandations** depuis la vue `hfbands_view_bandrecommandation`
- [x] **233 styles musicaux** uniques
- [x] **45 pays** représentés
- [x] **6 scènes** du Hellfest (Mainstage 1, Mainstage 2, Warzone, Valley, Temple, Altar)

#### Génération des fichiers JSON

- [x] `programmation.json` : 3 076 entrées de concerts
- [x] `recommandations.json` : 63 451 relations entre groupes
- [x] `kpis.json` : Indicateurs avec champs compatibles frontend (`nb_concerts`, `nb_groupes`, `nb_scenes`)
- [x] `repartitions.json` : Répartition par styles (233) et pays (45)
- [x] `top-groupes.json` : Top 20 groupes les plus fréquents
- [x] `styles.json` : Liste complète des 233 styles
- [x] `concerts-annee.json` : Répartition temporelle des concerts
- [x] `concerts-jour.json` : Répartition par jour (Vendredi, Samedi, Dimanche)
- [x] `charge-scenes.json` : Charge des 6 scènes par heure
- [x] `mode.json` : Mode "production"

#### Corrections de bugs

- [x] **BUG005** : Gestion des NULL dans les styles via `COALESCE(style, 'Inconnu')` pour éviter `colorFor: label is undefined`
- [x] **BUG006** : Correction des noms de champs dans `kpis.json` pour correspondre à l'interface TypeScript
- [x] **BUG007** : Génération de tous les fichiers JSON manquants (charge-scenes, concerts-jour, mode)

#### Scripts de déploiement

- [x] `deploy.sh` mis à jour pour utiliser `load-data.sh` au lieu de `build-data.mjs`
- [x] Suppression de la dépendance à `scripts/build-data.mjs`

---

## Statistiques du projet

| Metrique | Valeur |
|----------|--------|
| Langages | TypeScript, React, CSS |
| Composants | 8 composants principaux |
| Lignes de code | ~1500 (estime) |
| Dependances | ~25 packages |
| Donnees | 60+ groupes, 7 annees |

---

## Roadmap

### Bugs connus

- [x] BUG001 REPARTITION PAR PAYS - Affichage de la carte des pays des groupes selectionnes KO
- [x] BUG002 CONCERTS PAR ANNEE - La legende ne se met pas a jour avec les filtres
- [x] BUG003 TOP 20 GROUPES - Le visuel ne se met pas a jour avec les filtres
- [x] BUG004 PROGRAMMATION - Afficher le nom de la scene en blanc et le nom des groupes de la couleur de leur style

### Futures ameliorations

- [x] EVOL001 Affichage des groupes sur les pays par nombre et style
- [ ] EVOL002 Connexion a la base de donnees HFBands
- [ ] EVOL003 Algorithme de recommandation entre themes
- [ ] EVOL004 Algorithme de recommandation entre groupes
- [x] EVOL005 Mode plein ecran pour la carte REPARTITION PAR PAYS
- [ ] EVOL006 Recherche textuelle dans les groupes
- [ ] EVOL007 Fiches detaillees par groupe

### Idees

- [ ] Animation des transitions entre filtres
- [ ] Partage de liens avec les filtres appliques
- [ ] Comparaison entre annees
- [ ] Statistiques avancees (correlations entre styles)

---

## Support

Pour toute question ou probleme :

- Verifiez les logs de la console du navigateur
- Executez npm run build pour regenerer les donnees
- Consultez la documentation dans README.md

---

## Tags

`react` `typescript` `vite` `tailwindcss` `recharts` `d3.js` `dashboard` `dataviz` `hellfest` `music` `metadata`
