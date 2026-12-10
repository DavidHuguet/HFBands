#!/bin/bash
# start-dashboard.sh - Démarre le dashboard HFBands en local
# Usage: ./start-dashboard.sh
#
# Ce script:
# 1. Vérifie que les dépendances Node.js sont installées
# 2. Installe les dépendances npm si nécessaire
# 3. Démarre le serveur de développement Vite

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=========================================="
echo "  HFBands - Dashboard local"
echo "=========================================="
echo ""

# Vérifier que Node.js est installé
if ! command -v node &> /dev/null; then
    echo "❌ ERREUR: Node.js n'est pas installé."
    echo "   Installez Node.js (version >= 20) et réessayez."
    exit 1
fi

# Vérifier que npm est installé
if ! command -v npm &> /dev/null; then
    echo "❌ ERREUR: npm n'est pas installé."
    echo "   Installez Node.js (qui inclut npm) et réessayez."
    exit 1
fi

# Vérifier les dépendances npm
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances npm..."
    npm install
    echo "✅ Dépendances installées"
    echo ""
fi

# Vérifier que les fichiers de données existent
DATA_DIR="public/data"
REQUIRED_FILES=("programmation.json" "kpis.json" "repartitions.json" "styles.json" "recommandations.json" "charge-scenes.json" "concerts-annee.json" "concerts-jour.json" "top-groupes.json" "mode.json")

MISSING_FILES=()
for file in "${REQUIRED_FILES[@]}"; do
    if [ ! -f "$DATA_DIR/$file" ]; then
        MISSING_FILES+=("$file")
    fi
done

if [ ${#MISSING_FILES[@]} -gt 0 ]; then
    echo "⚠️  WARNING: Fichiers de données manquants:"
    for file in "${MISSING_FILES[@]}"; do
        echo "   - $file"
    done
    echo ""
    echo "Exécutez d'abord: ./load-data.sh"
    echo ""
fi

# Démarrer l'application
echo "🚀 Démarrage du serveur de développement..."
echo "   URL: http://localhost:5173"
echo "   Appuyez sur Ctrl+C pour arrêter"
echo ""

npm run dev
