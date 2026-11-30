#!/bin/bash
# test.sh - Script pour exécuter l'application HFBands en local
# Usage: ./test.sh

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=========================================="
echo "  HFBands - Exécution en local"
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

# Vérifier les dépendances
if [ ! -d "node_modules" ]; then
    echo "📦 Installation des dépendances..."
    npm install
    echo "✅ Dépendances installées"
    echo ""
fi

# Générer les données (mode démo si pas de DATABASE_URL)
echo "🔄 Génération des données..."
if [ -z "$DATABASE_URL" ]; then
    echo "   Mode: DEMO (données fictives)"
else
    echo "   Mode: PRODUCTION (connexion à PostgreSQL)"
fi
node scripts/build-data.mjs

echo ""
echo "✅ Données générées dans public/data/"
echo ""

# Démarrer l'application
echo "🚀 Démarrage du serveur de développement..."
echo "   URL: http://localhost:5173"
echo "   Appuyez sur Ctrl+C pour arrêter"
echo ""

npm run dev