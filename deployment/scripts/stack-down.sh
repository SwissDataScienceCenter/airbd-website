#!/bin/bash

prune_generated() {
  while IFS= read -r -d '' template; do
    printf 'rm %s\n' "${template%.template}"
    rm -f "${template%.template}"
  done < <(find . -name '*.template' -print0)
}

check_swarm() {
  [[ "$(docker info --format '{{.Swarm.ControlAvailable}}')" == 'true' ]]
}

main() {
  set -euC
  local -r root_dir=$(realpath "$(dirname "${BASH_SOURCE[0]}")/..")
  cd -- "${root_dir}"

  prune_generated

  if check_swarm; then
    docker stack rm airbd
  else
    docker compose --project-name airbd down
  fi
}

main "$@"
