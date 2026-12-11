#!/usr/bin/env bash
set -euo pipefail

declare -r COMPOSE_PROJECT=test-api
declare -r COMPOSE_FILE=test-api.yaml
declare -r COMPOSE=(docker compose -p "$COMPOSE_PROJECT" -f "$COMPOSE_FILE")
declare -r API_BASE_URL=http://localhost:8080

export POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(openssl rand -hex 32)
export API_BASE_URL

cleanup() {
    "${COMPOSE[@]}" down -v --remove-orphans
}
trap cleanup EXIT

"${COMPOSE[@]}" up --build -d --wait --wait-timeout 90

go test -v -count=1 ./ci -args "$@"
