#!/bin/bash

usage() {
	cat <<-EOF
	Usage: stack-down.sh

    Stop the containers and remove runtime files generated from templates.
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

deployment_mode() {
  local stacks projects

  if stacks="$(_docker stack ls --format '{{.Name}}' 2>/dev/null)"; then
    if grep -Fxq "${stack_name}" <<< "${stacks}"; then
      printf 'swarm'
      return
    fi
  fi

  if projects="$(_docker compose ls --format json --filter name="${stack_name}" 2>/dev/null)"; then
    if grep -Eq '"Name"[[:space:]]*:[[:space:]]*"'${stack_name}'"' <<< "${projects}"; then
      printf 'compose'
      return
    fi
  fi

  printf 'none'
}

main() {
  set -aeuC
  set -o pipefail
  local -r stack_name="airbd"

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

  case "$(deployment_mode)" in
    swarm)
      _docker stack rm "${stack_name}"
      ;;
    compose)
      _docker compose --project-name "${stack_name}" down
      ;;
    none)
      printf >&2 'ERROR: No Air.bd deployment found.\n'
      return 1
      ;;
  esac
}

main "$@"
