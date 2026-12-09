#!/bin/bash

usage() {
	cat <<-EOF
	Usage: swarm-up.sh

    Initialize and configure the Docker Swarm cluster using the node definitions from ./runtime/cluster/nodes.ini, falling back to ./configs/cluster/nodes.ini if the runtime configuration is not present.
	EOF
}

swarm_cluster_up() {
  local -r cluster_nodes_file=$(realpath -q "./runtime/cluster/nodes.ini" || realpath "./configs/cluster/nodes.ini")
  local docker_prefix=""

  if (( ${#DOCKER_PREFIX[@]} > 0 )); then
    printf -v docker_prefix '%q ' "${DOCKER_PREFIX[@]}"
  fi

  printf 'Swarm cluster: %s\n' "${cluster_nodes_file}"
  DOCKER_PREFIX_Q="${docker_prefix}" awk '
    BEGIN {
        docker_prefix = ENVIRON["DOCKER_PREFIX_Q"]
    }

    # Build the command, including SSH and the optional Docker prefix.
    function make_command(host, command) {
        if (docker_prefix != "")
            command = docker_prefix command

        if (host == "localhost")
            return command

        return "ssh " host " \"" command "\""
    }

    # Execute a command.
    function execute(host, command, cmd, status) {
        cmd = make_command(host, command)

        print(cmd)
        status = system(cmd)

        if (status != 0) {
            print "ERROR executing: " cmd > "/dev/stderr"
            exit 1
        }
    }

    # Execute a command and capture its output.
    function capture(host, command, cmd, result, status) {
        cmd = make_command(host, command)

        if ((cmd | getline result) <= 0) {
            close(cmd)
            print "ERROR capturing output: " cmd > "/dev/stderr"
            exit 1
        }

        status = close(cmd)

        if (status != 0) {
            print "ERROR executing: " cmd > "/dev/stderr"
            exit 1
        }

        return result
    }

    # Apply labels to a node from the manager.
    function apply_labels(node, labels,    n, i, label) {
        n = split(labels, a, ",")

        for (i = 1; i <= n; i++) {
            label = a[i]

            # Allow shorthand labels: store -> store=true
            if (label !~ /=/)
                label = label "=true"

            execute(manager_host,
                "docker node update --label-add " label " " node)
        }
    }

    /^[[:space:]]*(#|$)/ { next }

    {
        # Parse fields.
        host = $1
        labels = ""
        role = ""

        for (i = 2; i <= NF; i++) {
            if ($i ~ /^labels:/) {
                labels = substr($i, 8)
            }
            else if ($i ~ /^manager$/) {
                role="manager"
            }
            else {
                print "ERROR: unknown parameter: " $i > "/dev/stderr"
                exit 1
            }
        }

        # Validate values used in shell commands.
        if (host !~ /^[a-zA-Z0-9_.-]+$/ ||
            labels ~ /[^a-zA-Z0-9_.,=\/-]/) {
            print "ERROR: invalid characters in configuration" > "/dev/stderr"
            exit 1
        }

        if (!initialized) {
            # First node: join as manager.
            manager_host = host

            print "Initializing Swarm on " host "..."

            execute(host, "docker swarm init")

            worker_token = capture(host,
                "docker swarm join-token -q worker")

            manager_token = capture(host,
                "docker swarm join-token -q manager")

            manager_addr = capture(host,
                "docker info --format '\{\{.Swarm.NodeAddr\}\}'")

            initialized = 1
        }
        else if (role == "manager") {
            print "Joining " role host "..."

            execute(host,
                "docker swarm join --token " manager_token " " manager_addr)
        }
        else {
            print "Joining " role host "..."

            execute(host,
                "docker swarm join --token " worker_token " " manager_addr)
        }

        if (labels != "") {
            # Retrieve the actual Swarm node name.
            node = capture(host,
                "docker info --format '\{\{.Name\}\}'")

            # Apply labels from the manager.
            apply_labels(node, labels)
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

  swarm_cluster_up
}

main "$@"
