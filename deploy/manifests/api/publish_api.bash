#!/bin/sh


CICD_BSH_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}" )"  &> /dev/null && pwd)"
CICD_MANIFEST_DIR="$(cd "$(dirname "${CICD_BSH_DIR[0]}" )"  &> /dev/null && pwd)"
CICD_DEPLOY_DIR="$(cd "$(dirname "${CICD_MANIFEST_DIR[0]}" )"  &> /dev/null && pwd)"
APP_ROOT_DIR="$(cd "$(dirname "${CICD_DEPLOY_DIR[0]}" )"  &> /dev/null && pwd)"
API_SRC_DIR="${APP_ROOT_DIR}/apps/api"




# Build and push images
cd "${API_SRC_DIR}"
echo "Current working directory: $(pwd)"

RANDOM_TEXT="$( tr -dc 'a-zA-Z0-9' < /dev/urandom | head -c 10; echo ""
)"
LISTAH_API_IMAGE_NAME_TAG="${LISTAH_API_IMAGE_NAME}:${RANDOM_TEXT}"
LISTAH_API_IMAGE_FULL_NAME="${CONTAINER_REGISTRY_URL}/${LISTAH_API_IMAGE_NAME_TAG}"


echo "CONTAINER_REGISTRY_URL:    ${CONTAINER_REGISTRY_URL}"
echo "CONTAINER_REGISTRY_NAME:   ${CONTAINER_REGISTRY_URL}"
echo "LISTAH_API_IMAGE_NAME_TAG:        ${LISTAH_API_IMAGE_NAME_TAG}"
echo "LISTAH_API_IMAGE_FULL_NAME:       ${LISTAH_API_IMAGE_FULL_NAME}"


echo "Logging into ${CONTAINER_REGISTRY_NAME}"
az acr login --name ${CONTAINER_REGISTRY_NAME}

echo "Building image ${LISTAH_API_IMAGE_FULL_NAME}"
# docker build --platform linux/amd64,linux/arm64 -t "${LISTAH_API_IMAGE_FULL_NAME}" .
docker build --platform linux/arm64 -t "${LISTAH_API_IMAGE_FULL_NAME}" .

echo "Pushing image ${LISTAH_API_IMAGE_FULL_NAME}"
docker push "${LISTAH_API_IMAGE_FULL_NAME}"
