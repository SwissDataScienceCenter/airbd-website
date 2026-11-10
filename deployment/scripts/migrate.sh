#!/bin/bash

usage() {
	cat <<-EOF
	Usage: migrate.sh

    Migrate the metastore database, create tables.

    Prerequisites:
    - The AirBd stack must be deployed.
	EOF
}

check_swarm() {
    [[ "$(docker info --format '{{.Swarm.ControlAvailable}}')" == 'true' ]]
}

main() {
  set -aeuC
  set -o pipefail

  if [[ "${1:-null}" == "--help" ]]; then
    usage;
    return
  fi

  local -r root_dir="$(realpath "$(dirname "${BASH_SOURCE[0]}")/..")"
  cd -- "${root_dir}"

  # shellcheck disable=SC1091
  source .env

  if check_swarm; then
	container_id="$(docker ps --quiet --filter label=com.docker.swarm.service.name=airbd_backend|head -1)"
  else
    container_id="$(docker compose -p airbd ps --quiet backend|head -1)"
  fi

  if [[ -z "${container_id}" ]]; then
    printf 'ERROR - backend service not found.\n' >&2
      return 1
  fi

  docker exec "${container_id}" /app/goose.sh up
}

main "$@"
