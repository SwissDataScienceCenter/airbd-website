#!/bin/bash

usage() {
	cat <<-EOF
	Usage: migrate.sh

    Migrate the metastore database, create tables.

    Prerequisites:
    - The AirBd stack must be deployed.
	EOF
}

migrate_up() {
  docker run \
	--network airbd_net \
	--volume "${root_dir}/db/migrations:/app/db/migrations:ro" \
	--volume "${root_dir}/runtime/secrets/metastore.pass:/run/secrets/db.pass" \
	--rm "ghcr.io/swissdatasciencecenter/airbd-website-backend:${IMAGE_TAG:-latest}" \
	/app/goose.sh up
}

main() {
  set -aeuC
  set -o pipefail

  if [[ "${1:-null}" == "--help" ]]; then
    usage;
    return
  fi

  local -r root_dir="$(realpath "$(dirname "${BASH_SOURCE[0]}")/..")"
  cd -- "${root_dir}"

  # shellcheck disable=SC1091
  source .env

  migrate_up
}

main "$@"
