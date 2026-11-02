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

    if ! check_swarm; then
		printf 'ERROR - No docker swarm available.\n(stack-up.sh)\n'
        return 1
    fi

    prune_generated
    docker stack rm airbd
}

main "$@"
