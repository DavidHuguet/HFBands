# Historique des versions – HFBands

> Suivi des modifications et évolutions du dashboard HFBands

---

## 📅 **Versions**

### **v0.0.1** – Version initiale (Work in Progress)

**Date** : 2024-11-30  
**État** : En développement  

#### ✨ **Fonctionnalités initiales**

- [x] Chargement des données depuis des fichiers JSON
- [x] Affichage des indicateurs clés (KPIs)
- [x] Graphique "Concerts par jour"
- [x] Graphique "Top 20 groupes"
- [x] Répartition par style (PieChart)
- [x] Répartition par pays (PieChart)
- [x] Répartition par notoriété (PieStat)
- [x] Tableau de programmation
- [x] Script de déploiement Scaleway S3

---

### **v0.0.2** – Améliorations de base

**Date** : 2024-11-30  

#### ✅ **Modifications**

- [x] Suppression de l'indicateur "Durée moyenne"
- [x] Suppression du visuel "Charge des scènes (heure × scène)"
- [x] Suppression du visuel "Hiérarchie des styles"
- [x] Suppression de l'indicateur "Durée moyenne" dans KpiCards
- [x] Suppression des colonnes "Heure" et "Durée" dans le tableau de programmation

#### 📊 **Nouvelles fonctionnalités**

- [x] Remplacement de "Concerts par jour" par "Concerts par année" avec frise temporelle
- [x] Ajout de la carte du monde pour "Répartition par pays"
- [x] Réorganisation des visuels (Recommandations de groupes en premier)

---

### **v0.0.3** – Filtrage et interactions

**Date** : 2024-11-30  

#### 🎛️ **Fonctionnalités de filtrage**

- [x] Ajout de filtres **Style**, **Scène**, **Date**
- [x] Application des filtres à tous les visuels
- [x] Mise à jour dynamique des KPIs selon les filtres
- [x] Bouton de réinitialisation des filtres

#### 🌍 **Carte améliorée**

- [x] Correction des problèmes d'affichage de la carte
- [x] Palette de couleurs en bleu (#294EAA base)
- [x] Gestion des codes pays ISO_A2 et ISO_A3
- [x] Légende des pays avec compteurs

---

### **v0.0.4** – Sélection multiple et cohérence

**Date** : 2024-11-30  

#### 🔄 **Sélection multiple**

- [x] Sélection de **plusieurs valeurs** dans chaque filtre
- [x] Menu déroulant avec checkboxes pour une meilleure UX
- [x] Affichage du nombre d'éléments sélectionnés

#### 🎨 **Charte graphique unifiée**

- [x] Passage de toutes les couleurs en **bleu (#294EAA)**
- [x] Remplacement du rouge #E31C23 par le bleu dans tous les composants
- [x] Remplacement de l'orange #FF6A13 par le bleu dans tous les composants
- [x] Légende des styles ajoutée à "Concerts par année" et "Top 20 groupes"
- [x] Correction des couleurs dans HeatmapScene (remplacement du rouge par le bleu)

#### 📊 **Améliorations des visuels**

- [x] Points dans "Recommandations de groupes" proportionnels au **nombre de concerts**
- [x] Message clair dans "Programmation" quand aucun concert ne correspond
- [x] Correction de la hauteur de la carte pour éviter le débordement

---

### **v0.0.5** – Finalisation et documentation

**Date** : 2024-11-30  

#### ✅ **Corrections finales**

- [x] Ajout de la mention "Créé par Archi-Volt" dans le footer
- [x] Suppression de "Répartition par notoriété"
- [x] Évolution de la palette de couleurs pour la carte
- [x] Ajout du contact email: **contact@archi-volt.eu** dans README.md
- [x] Suppression de la colonne "Notoriété" dans le tableau Programmation
- [x] Suppression de la colonne "Durée" dans le tableau Programmation
- [x] Suppression de l'indicateur "Durée moyenne" des KPIs
- [x] Création du script **test.sh** pour exécution locale

#### 📊 **Améliorations des visuels**

- [x] Ajout de la légende des couleurs dans "Concerts par année" et "Top 20 groupes"
- [x] Utilisation de la même palette de couleurs que le graphe de recommandations
- [x] Application des filtres sur "Concerts par année" et "Top 20 groupes"

#### 📚 **Documentation**

- [x] Ajout de **README.md** avec :
  - Description du projet
  - Instructions de déploiement
  - Structure du projet
  - Technologies utilisées
- [x] Ajout de **VERSIONS.md** pour l'historique

---

## 📊 **Statistiques du projet**

| Métrique | Valeur |
|----------|--------|
| **Langages** | TypeScript, React, CSS |
| **Composants** | 8 composants principaux |
| **Lignes de code** | ~1500 (estimé) |
| **Dépendances** | ~25 packages |
| **Données** | 60+ groupes, 7 années |

---

## 🎯 **Roadmap**

### **Bugs connus**

- [ ] BUG001 REPARTITION PAR PAYS Affichage de la carte des pays des groupes selectionnés KO
- [ ] BUG002 CONCERTS PAR ANNEE La légende ne se met pas à jour avec les filtres
- [ ] BUG003 TOP 20 GROUPES Le visuel ne se met pas à jour avec les filtres


### 🔜 **Futures améliorations**

- [ ] EVOL001 Connexion à la base de donnéeFBands
- [ ] EVOL002 Algorithme de recommandation entre thèmes
- [ ] EVOL003 Algorithme de recommandation entre groupes
- [ ] EVOL004 Mode plein écran pour les graphique
- [ ] EVOL005 Recherche textuelle dans les groupes
- [ ] EVOL006 Fiches détaillées par groupe

### 💡 **Idées**

- [ ] Animation des transitions entre filtres
- [ ] Partage de liens avec les filtres appliqués
- [ ] Comparaison entre années
- [ ] Statistiques avancées (corrélations entre styles)

---

## 📞 **Support**

Pour toute question ou problème :

- Vérifiez les logs de la console du navigateur
- Exécutez `npm run build` pour régénérer les données
- Consultez la documentation dans `README.md`

---

## 🏷️ **Tags**

`react` `typescript` `vite` `tailwindcss` `recharts` `d3.js` `dashboard` `dataviz` `hellfest` `music` `metadata`
