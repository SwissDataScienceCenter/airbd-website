#!/bin/bash

swarm_cluster_down() {
    local -r cluster_nodes_file=$(realpath "./configs/cluster/nodes.ini")

    awk '
    /^[[:space:]]*(#|$)/ { next }

    {
        lines[++count] = $0
    }

    END {
        for (i = count; i > 0; i--) {
            $0 = lines[i]

            host = $1
            user = ""

            for (j = 2; j <= NF; j++) {
                if ($j ~ /^sudo:/)
                    user = substr($j, 6)
            }

            # Build command.
            cmd = ""

            if (host != "localhost")
                cmd = "ssh " host " "

            if (user != "")
                cmd = cmd "sudo -u " user " "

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
    set -euC
    local -r root_dir=$(realpath "$(dirname "${BASH_SOURCE[0]}")/..")
    cd -- "${root_dir}"

    swarm_cluster_down
}

main "$@"
