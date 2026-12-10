#!/bin/bash
# test.sh - Exécute en local: charge les données + démarre le dashboard
# Usage: ./test.sh
#
# Ce script exécute simplement:
# 1. ./load-data.sh (charge les données depuis PostgreSQL)
# 2. ./start-dashboard.sh (démarre le serveur Vite)

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "=========================================="
echo "  HFBands - Exécution complète en local"
echo "=========================================="
echo ""

# Exécuter load-data.sh
echo "Étape 1: Chargement des données..."
./load-data.sh

echo ""

# Exécuter start-dashboard.sh
echo "Étape 2: Démarrage du dashboard..."
./start-dashboard.sh
