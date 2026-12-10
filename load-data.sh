#!/bin/bash
# load-data.sh - Charge les données depuis PostgreSQL vers les fichiers JSON
# Usage: ./load-data.sh
#
# Ce script:
# 1. Vérifie que Python3 est installé
# 2. Exécute generate_data.py pour récupérer les données depuis PostgreSQL
# 3. Génère tous les fichiers JSON dans public/data/

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=========================================="
echo "  HFBands - Chargement des données"
echo "=========================================="
echo ""

# Vérifier que Python est disponible
if ! command -v python3 &> /dev/null; then
    echo "❌ ERREUR: Python3 n'est pas installé."
    echo "   Installez-le avec votre gestionnaire de paquets."
    exit 1
fi

# Vérifier que psycopg2-binary est installé
if ! python3 -c "import psycopg2" 2>/dev/null; then
    echo "⚠️  WARNING: psycopg2-binary n'est pas installé."
    echo "   Installation en cours..."
    pip3 install psycopg2-binary
    echo "✅ psycopg2-binary installé"
    echo ""
fi

# Exécuter le script de génération
echo "🔄 Chargement des données depuis PostgreSQL..."
python3 data-preparation/generate_data.py

echo ""
echo "✅ Données chargées dans public/data/"
echo ""

# Afficher la taille des fichiers générés
echo "Fichiers générés:"
for file in public/data/*.json; do
    if [ -f "$file" ]; then
        size=$(du -h "$file" | cut -f1)
        filename=$(basename "$file")
        count=$(python3 -c "import json; print(len(json.load(open('$file'))))" 2>/dev/null || echo "N/A")
        echo "  - $filename ($size, $count entrées)"
    fi
done
