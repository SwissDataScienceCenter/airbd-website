#!/bin/bash

usage() {
	cat <<-EOF
	Usage: stack-down.sh [--compose]

    Stop the containers and remove runtime files generated from templates.

    Option:
    --compose  assume docker compose mode
	EOF
}

_docker() {
  "${DOCKER_PREFIX[@]+"${DOCKER_PREFIX[@]}"}" "$(command -v docker)" "$@"
}

prune_generated() {
  while IFS= read -r -d '' template; do
    printf 'rm %s\n' "${template%.template}"
    rm -f "${template%.template}"
  done < <(find . -name '*.template' -print0)
}

check_swarm() {
  [[ "$(_docker info --format '{{.Swarm.ControlAvailable}}')" == 'true' ]]
}

main() {
  set -aeuC
  set -o pipefail

  if [[ "${1:-}" == "--help" ]]; then
    usage;
    return
  fi

  local -r root_dir=$(realpath "$(dirname "${BASH_SOURCE[0]}")/..")
  cd -- "${root_dir}"

  DOCKER_PREFIX=()

  # shellcheck disable=SC1091
  source .env

  prune_generated

  if [[ "${1:-}" != "--compose" ]] && check_swarm; then
    _docker stack rm airbd
  else
    _docker compose --project-name airbd down
  fi
}

main "$@"
