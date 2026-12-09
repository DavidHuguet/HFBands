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
