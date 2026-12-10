#!/bin/bash
# deploy.sh - Script de déploiement vers Scaleway Object Storage
# Usage: ./deploy.sh [bucket_name] [version]
# Exemples:
#   ./deploy.sh                    # Build + déploie dist/ vers la racine
#   ./deploy.sh hfbands v1         # Déploie v1 dans /v1/
#   ./deploy.sh hfbands v2         # Déploie v2 dans /v2/

set -e  # Arrête le script en cas d'erreur

# Configuration par défaut
BUCKET_NAME="${1:-hfbands}"
VERSION="${2:-all}"  # all, v1, ou v2
REGION="fr-par"
ENDPOINT="https://s3.${REGION}.scw.cloud"
PROFILE="scaleway"
SOURCE_DIR="$(dirname "$0")"  # Dossier courant du script

# Déterminer la source et la destination en fonction de la version
case "$VERSION" in
    v1)
        DEST_PREFIX="v1/"
        SYNC_SOURCE="$SOURCE_DIR/"
        EXCLUDE_PATTERNS=(
            "--exclude" "v2/*"
            "--exclude" "deploy.sh"
            "--exclude" ".DS_Store"
            "--exclude" ".git/*"
            "--exclude" "src/*"
            "--exclude" "scripts/*"
            "--exclude" "data-preparation/*"
        )
        ;;
    v2)
        DEST_PREFIX="v2/"
        SYNC_SOURCE="$SOURCE_DIR/v2/"
        EXCLUDE_PATTERNS=(
            "--exclude" "deploy.sh"
            "--exclude" ".DS_Store"
        )
        ;;
    all|*)
        # Pour la version "all", on build et déploie le dossier dist/
        DEST_PREFIX=""  # Déploie à la racine du bucket
        SYNC_SOURCE="$SOURCE_DIR/dist/"
        EXCLUDE_PATTERNS=(
            "--exclude" "deploy.sh"
            "--exclude" ".DS_Store"
        )
        ;;
esac

# Vérifier que awscli est installé
if ! command -v aws &> /dev/null; then
    echo "❌ ERREUR: AWS CLI n'est pas installé."
    echo "   Installez-le avec: pip install --user awscli"
    exit 1
fi

# Vérifier que le profil existe
if ! aws configure get aws_access_key_id --profile "$PROFILE" &> /dev/null; then
    echo "❌ ERREUR: Le profil AWS '$PROFILE' n'est pas configuré."
    echo "   Configurez-le avec: aws configure --profile $PROFILE"
    exit 1
fi

# Pour la version "all", exécuter le build avant le déploiement
if [ "$VERSION" = "all" ]; then
    echo "🔨 Installation des dépendances et construction de l'application..."
    cd "$SOURCE_DIR"
    
    # Vérifier que npm est disponible
    if ! command -v npm &> /dev/null; then
        echo "❌ ERREUR: npm n'est pas installé ou n'est pas dans le PATH."
        echo "   Installez Node.js et npm, puis réessayez."
        exit 1
    fi
    
    # Vérifier la version de Node.js (Tailwind/Oxide nécessite Node 18+)
    NODE_VERSION=$(node --version 2>/dev/null | sed 's/^v//' | cut -d. -f1)
    if [ -z "$NODE_VERSION" ] || [ "$NODE_VERSION" -lt 18 ]; then
        echo "⚠️  WARNING: Node.js version 18+ est recommandée pour Tailwind CSS v4."
        echo "   Version détectée: $(node --version 2>/dev/null || echo 'non trouvée')"
        echo "   Certaines dépendances peuvent ne pas fonctionner correctement."
        echo ""
    fi

    # Installer les dépendances si nécessaire
    if [ ! -d "node_modules" ] || [ ! -f "package-lock.json" ] || [ ! -f "yarn.lock" ]; then
        echo "📦 Installation des dépendances..."
        
        # Essayer yarn d'abord (meilleure gestion des dépendances optionnelles)
        if command -v yarn &> /dev/null; then
            echo "   Utilisation de yarn..."
            if ! yarn install; then
                echo "⚠️  Échec de yarn install, nettoyage..."
                rm -rf node_modules yarn.lock
                if ! yarn install; then
                    echo "❌ ERREUR: yarn a échoué."
                    exit 1
                fi
            fi
        else
            # Utiliser npm
            echo "   Utilisation de npm..."
            if ! npm install; then
                echo "⚠️  Échec de npm install, tentative de nettoyage..."
                rm -rf node_modules package-lock.json
                echo "   Réinstallation avec --force..."
                if ! npm install --force; then
                    echo "❌ ERREUR: npm a échoué."
                    echo "   Essayez: rm -rf node_modules package-lock.json && npm install --force"
                    exit 1
                fi
            fi
        fi
    fi
    
    # Exécuter chaque étape du build séparément pour de meilleurs messages d'erreur
    echo "🔨 Exécution du build..."
    
    # Étape 1: Générer les données depuis PostgreSQL
    echo "   - Chargement des données depuis PostgreSQL..."
    if ! ./load-data.sh; then
        echo "❌ ERREUR: Le chargement des données a échoué."
        exit 1
    fi
    
    # Étape 2: Compiler TypeScript
    echo "   - Compilation TypeScript..."
    if ! npx tsc -b; then
        echo "❌ ERREUR: La compilation TypeScript a échoué."
        echo "   Vérifiez les erreurs TypeScript ci-dessus."
        exit 1
    fi
    
    # Étape 3: Build Vite
    echo "   - Build Vite..."
    if ! npx vite build; then
        echo "⚠️  Échec du build Vite, tentative de nettoyage des dépendances..."
        echo "   Suppression de node_modules et package-lock.json..."
        rm -rf node_modules package-lock.json
        echo "   Réinstallation des dépendances..."
        if ! npm install; then
            echo "❌ ERREUR: Impossible de réinstaller les dépendances."
            exit 1
        fi
        echo "   Nouvelle tentative de build Vite..."
        if ! npx vite build; then
            echo "❌ ERREUR: Le build Vite a échoué après nettoyage."
            echo "   Vérifiez la configuration de Vite."
            echo "   Essayez manuellement: rm -rf node_modules package-lock.json && npm install && npm run build"
            exit 1
        fi
    fi
    
    # Vérifier que dist/ a été créé
    if [ ! -d "$SOURCE_DIR/dist" ]; then
        echo "❌ ERREUR: Le dossier dist/ n'a pas été créé après le build."
        echo "   Vérifiez que Vite est correctement configuré."
        exit 1
    fi
    
    echo "✅ Build terminé avec succès !"
    echo ""
fi

echo "🚀 Déploiement en cours..."
echo "   Bucket: $BUCKET_NAME"
echo "   Version: ${VERSION:-all}"
echo "   Source: $SYNC_SOURCE"
echo "   Destination: s3://${BUCKET_NAME}/${DEST_PREFIX}"
echo ""

# Vérifier que la source existe
if [ ! -d "$SYNC_SOURCE" ]; then
    echo "❌ ERREUR: Le dossier source '$SYNC_SOURCE' n'existe pas."
    if [ "$VERSION" = "all" ]; then
        echo "   Pour la version 'all', assurez-vous d'avoir exécuté 'npm run build' pour générer le dossier dist/"
    fi
    exit 1
fi

# Configurer le bucket en mode website
echo "📋 Configuration du bucket pour le site web..."
aws s3api put-bucket-website --bucket "$BUCKET_NAME" \
  --website-configuration '{"IndexDocument": {"Suffix": "index.html"}, "ErrorDocument": {"Key": "error.html"}}' \
  --profile "$PROFILE" \
  --endpoint-url="$ENDPOINT" || true  # Ignore l'erreur si déjà configuré

# Synchronisation avec les exclusions appropriées
aws s3 sync "$SYNC_SOURCE" "s3://${BUCKET_NAME}/${DEST_PREFIX}" \
  --profile "$PROFILE" \
  --endpoint-url="$ENDPOINT" \
  --acl public-read \
  "${EXCLUDE_PATTERNS[@]}" \
  --delete  # Supprime les fichiers distants qui n'existent plus localement

# Vérification
echo ""
echo "✅ Déploiement terminé avec succès !"
echo ""

# Afficher les URLs d'accès
if [ "$VERSION" = "v2" ]; then
    echo "📍 URL de la V2:"
    echo "   https://${BUCKET_NAME}.s3-website.${REGION}.scw.cloud/${DEST_PREFIX}"
elif [ "$VERSION" = "v1" ]; then
    echo "📍 URL de la V1:"
    echo "   https://${BUCKET_NAME}.s3-website.${REGION}.scw.cloud/${DEST_PREFIX}"
else
    echo "📍 URL du site:"
    echo "   https://${BUCKET_NAME}.s3-website.${REGION}.scw.cloud/"
fi

echo ""
echo "Pour lister les fichiers déployés:"
echo "   aws s3 ls s3://${BUCKET_NAME}/${DEST_PREFIX} --profile $PROFILE --endpoint-url=$ENDPOINT --recursive"
