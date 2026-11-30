#!/bin/bash
# deploy.sh - Script de déploiement vers Scaleway Object Storage
# Usage: ./deploy.sh [bucket_name] [version]
# Exemples:
#   ./deploy.sh                    # Déploie tout vers s3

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
        EXCLUDE_PATTERNS=("--exclude" "v2/*" "--exclude" "deploy.sh" "--exclude" ".DS_Store")
        ;;
    v2)
        DEST_PREFIX="v2/"
        SYNC_SOURCE="$SOURCE_DIR/v2/"
        EXCLUDE_PATTERNS=("--exclude" "deploy.sh" "--exclude" ".DS_Store")
        ;;
    all|*)
        DEST_PREFIX="hfbands/"
        SYNC_SOURCE="$SOURCE_DIR/"
        EXCLUDE_PATTERNS=("--exclude" "deploy.sh" "--exclude" ".DS_Store")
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

echo "🚀 Déploiement en cours..."
echo "   Bucket: $BUCKET_NAME"
echo "   Version: ${VERSION:-all}"
echo "   Source: $SYNC_SOURCE"
echo "   Destination: s3://${BUCKET_NAME}/${DEST_PREFIX}"
echo ""

# Synchronisation avec les exclusions appropriées
aws s3 sync "$SYNC_SOURCE" "s3://${BUCKET_NAME}/${DEST_PREFIX}/" \
  --profile "$PROFILE" \
  --endpoint-url="$ENDPOINT" \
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
    echo ""
    echo "   Exemple: https://${BUCKET_NAME}.s3-website.${REGION}.scw.cloud/v2/"
elif [ "$VERSION" = "v1" ]; then
    echo "📍 URL de la V1:"
    echo "   https://${BUCKET_NAME}.s3-website.${REGION}.scw.cloud/${DEST_PREFIX}"
    echo ""
    echo "   Exemple: https://${BUCKET_NAME}.s3-website.${REGION}.scw.cloud/Pouls/"
else
    echo "📍 URLs d'accès:"
    echo "   V1: https://${BUCKET_NAME}.s3-website.${REGION}.scw.cloud/Pouls/"
    echo "   V2: https://${BUCKET_NAME}.s3-website.${REGION}.scw.cloud/v2/"
fi

echo ""
echo "Pour lister les fichiers déployés:"
echo "   aws s3 ls s3://${BUCKET_NAME}/${DEST_PREFIX} --profile $PROFILE --endpoint-url=$ENDPOINT --recursive"
