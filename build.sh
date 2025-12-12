#!/bin/bash

# Stop on error
set -e

# Read if docker_host file exists
# If not, ask for hostname

if [ -f docker_host ]; then
    HOSTNAME=$(cat docker_host)
    echo "Using Docker Hostname: ${HOSTNAME}"
    echo "Delete docker_host file to change hostname"
else
    echo "Enter Docker Hostname:"
    read HOSTNAME
    echo "${HOSTNAME}" > docker_host
fi

IMAGE=immich-inkplate/server

COMMIT_ID=$(git log --format="%H" -n 1)
DATE=$(date +%Y%m%d)

REPOSITORY="${HOSTNAME}/${IMAGE}"
TAG="${REPOSITORY}:latest"

docker build . -t "${TAG}"
docker push "${TAG}"
