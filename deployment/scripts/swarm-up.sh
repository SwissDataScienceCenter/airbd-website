#!/bin/bash

usage() {
	cat <<-EOF
	Usage: swarm-up.sh

    Initialize and configure the Docker Swarm cluster using the node definitions from ./runtime/cluster/nodes.ini, falling back to ./configs/cluster/nodes.ini if the runtime configuration is not present.
	EOF
}

swarm_cluster_up() {
    local -r cluster_nodes_file=$(realpath -q "./runtime/cluster/nodes.ini" || realpath "./configs/cluster/nodes.ini")
    printf 'Swarm cluster: %s\n' "${cluster_nodes_file}"
    awk '
    # Build the command, including SSH and sudo.
    function make_command(host, user, command, prefix) {
        prefix = (user != "" ? "sudo -u " user " " : "")

        if (host == "localhost")
            return prefix command

        return "ssh " host " \"" prefix command "\""
    }

    # Execute a command.
    function execute(host, user, command, cmd, status) {
        cmd = make_command(host, user, command)

        status = system(cmd)

        if (status != 0) {
            print "ERROR executing: " cmd > "/dev/stderr"
            exit 1
        }
    }

    # Execute a command and capture its output.
    function capture(host, user, command, cmd, result, status) {
        cmd = make_command(host, user, command)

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

            execute(manager_host, manager_user,
                "docker node update --label-add " label " " node)
        }
    }

    /^[[:space:]]*(#|$)/ { next }

    {
        # Parse fields.
        host = $1
        user = ""
        labels = ""
        role = ""

        for (i = 2; i <= NF; i++) {
            if ($i ~ /^sudo:/) {
                user = substr($i, 6)
            }
            else if ($i ~ /^labels:/) {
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
            user !~ /^[a-zA-Z0-9_.-]*$/ ||
            labels ~ /[^a-zA-Z0-9_.,=\/-]/) {
            print "ERROR: invalid characters in configuration" > "/dev/stderr"
            exit 1
        }

        if (!initialized) {
            # First node: join as manager.
            manager_host = host
            manager_user = user

            print "Initializing Swarm on " host "..."

            execute(host, user, "docker swarm init")

            worker_token = capture(host, user,
                "docker swarm join-token -q worker")

            manager_token = capture(host, user,
                "docker swarm join-token -q manager")

            manager_addr = capture(host, user,
                "docker info --format '\{\{.Swarm.NodeAddr\}\}'")

            initialized = 1
        }
        else if (role == "manager") {
            print "Joining " role host "..."

            execute(host, user,
                "docker swarm join --token " manager_token " " manager_addr)
        }
        else {
            print "Joining " role host "..."

            execute(host, user,
                "docker swarm join --token " worker_token " " manager_addr)
        }

        if (labels != "") {
            # Retrieve the actual Swarm node name.
            node = capture(host, user,
                "docker info --format '\{\{.Name\}\}'")

            # Apply labels from the manager.
            apply_labels(node, labels)
        }
    }
    ' "${cluster_nodes_file}"
}

main() {
  set -aeuC
  local -r root_dir=$(realpath "$(dirname "${BASH_SOURCE[0]}")/..")
  cd -- "${root_dir}"

  if [[ "${1:-null}" == "--help" ]]; then
    usage;
    return
  fi

  swarm_cluster_up
}

main "$@"
