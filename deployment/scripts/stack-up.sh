#!/bin/bash

usage() {
	cat <<-EOF
	Usage: stack-up.sh [--config|--pull|--compose]

    Deploy the Air.bd stack using Docker Compose (default) or Docker Swarm.

    Option:
    --swarm    deploy the stack using docker swarm. Must be run on a Swarm node
    --config   generate and print the compose configuration without deploying
    --pull     pull the images referenced in the generated compose configuration

    Prerequisites:
    - Required environment variables must be configured in .env.
    - Required secrets and certificates must be generated (gen-secrets.sh, gen-certs.sh)
	EOF
}

_docker() {
  "${DOCKER_PREFIX[@]+"${DOCKER_PREFIX[@]}"}" "$(command -v docker)" "$@"
}

compose() {
  shopt -s nullglob
  local -a compose_files=(compose/*.yaml)

  if [[ -n "${ENVIRON:-}" ]]; then
    compose_files+=(compose/"${ENVIRON}"/*.yaml)
  fi

  docker stack config "${compose_files[@]/#/-c}"
}

generate_templates() {
  local template output

  command -v envsubst >/dev/null || {
    printf 'ERROR - envsubst not found.\n' >&2
      return 1
  }

  while IFS= read -r -d '' template; do
    output="${template%.template}"
    envsubst < "$template" >| "$output"
  done < <(find . -type f -name '*.template' -print0)
}

require_swarm_manager() {
  if [[ "$(_docker info --format '{{.Swarm.ControlAvailable}}')" != 'true' ]]; then
    printf >&2 '%s\n' \
      'ERROR: --swarm requires Docker Swarm to be active on a manager node.' \
      '       Run this command on a Swarm manager, or omit --swarm to use Docker Compose.'
    return 1
  fi
}

main() {
  set -aeuC
  set -o pipefail
  local -r stack_name="airbd"

  if [[ "${1:-}" == "--help" ]]; then
    usage;
    return
  fi

  local -r root_dir="$(realpath "$(dirname "${BASH_SOURCE[0]}")/..")"
  cd -- "${root_dir}"

  DOCKER_PREFIX=()

  # shellcheck disable=SC1091
  source .env

  if [[ "${1:-}" == "--config" ]]; then
    compose
    return
  fi

  if [[ "${1:-}" == "--pull" ]]; then
    compose | _docker compose --file - pull --policy always
    return
  fi

  generate_templates

  if [[ "${1:-}" == "--swarm" ]]; then
    require_swarm_manager
    compose | _docker stack deploy --detach --prune --compose-file - "${stack_name}"
  else
    compose | _docker compose --project-name "${stack_name}" --file - up --detach
  fi

}

main "$@"
