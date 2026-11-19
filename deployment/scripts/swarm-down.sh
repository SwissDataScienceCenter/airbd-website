#!/bin/bash

usage() {
	cat <<-EOF
	Usage: swarm-down.sh

    Stop and remove the Docker Swarm services and leave the cluster, using the node definitions from ./runtime/cluster/nodes.ini, or falling back to ./configs/cluster/nodes.ini if the runtime configuration is unavailable.
	EOF
}

swarm_cluster_down() {
  local -r cluster_nodes_file=$(realpath "./configs/cluster/nodes.ini")
  local docker_prefix

  if (( ${#DOCKER_PREFIX[@]} > 0 )); then
    printf -v docker_prefix '%q ' "${DOCKER_PREFIX[@]}"
  fi

  DOCKER_PREFIX_Q="${docker_prefix}" awk '
    BEGIN {
        docker_prefix = ENVIRON["DOCKER_PREFIX_Q"]
    }

    /^[[:space:]]*(#|$)/ { next }

    {
        lines[++count] = $0
    }

    END {
        for (i = count; i > 0; i--) {
            $0 = lines[i]

            host = $1

            # Build command.
            cmd = ""

            if (host != "localhost")
                cmd = "ssh " host " "

            cmd = cmd docker_prefix

            # First processed node is the manager.
            if (i == count)
                cmd = cmd "docker swarm leave --force"
            else
                cmd = cmd "docker swarm leave"

            print "Leaving Swarm: " host

            if (system(cmd) != 0) {
                print "ERROR: " cmd > "/dev/stderr"
                exit 1
            }
        }
    }
  ' "${cluster_nodes_file}"
}

main() {
  set -aeuC
  set -o pipefail

  if [[ "${1:-null}" == "--help" ]]; then
    usage;
    return
  fi

  local -r root_dir=$(realpath "$(dirname "${BASH_SOURCE[0]}")/..")
  cd -- "${root_dir}"

  DOCKER_PREFIX=()

  # shellcheck disable=SC1091
  source .env

  swarm_cluster_down
}

main "$@"
