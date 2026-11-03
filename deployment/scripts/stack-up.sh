#!/bin/bash

usage() {
	cat <<-EOF
	Usage: stack-up.sh [--config]

    Deploy the Air.bd swarm stack. 

    Option: --config generate and print the generated compose file without deploying.

    Prerequisites:
    - Required environment variables must be configured in .env.
    - Required secrets and certificates must be generated (gen-secrets.sh, gen-certs.sh)
    - Docker Swarm must be initialized, and the current node must be an active manager (swarm-up.sh).
	EOF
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

check_swarm() {
    [[ "$(docker info --format '{{.Swarm.ControlAvailable}}')" == 'true' ]]
}

main() {
  set -aeuC
  set -o pipefail

  if [[ "${1:-}" == "--help" ]]; then
    usage;
    return
  fi

  local -r root_dir="$(realpath "$(dirname "${BASH_SOURCE[0]}")/..")"
  cd -- "${root_dir}"

  # shellcheck disable=SC1091
  source .env

  if [[ "${1:-}" == "--config" ]]; then
    compose
	return
  fi

  if ! check_swarm; then
    printf 'ERROR - No Docker Swarm manager available.\n(swarm-up.sh)\n' >&2
    return 1
  fi

  generate_templates
  compose | docker stack deploy --detach --prune --compose-file - airbd
}

main "$@"
