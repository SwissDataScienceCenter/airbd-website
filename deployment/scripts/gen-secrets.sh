#!/bin/bash

usage() {
	cat <<-EOF
	Usage: gen-secrets.sh [--force]

    Generates password and HTTP authentication files (*.pass and *.htpass) in ./runtime/secrets/.

    Existing secrets are preserved by default. Use --force to regenerate and overwrite all existing secrets.
	EOF
}

generate_secret() {
  printf '%s\n' "$(LC_ALL=C openssl rand -base64 64|tr -d '\n\r/=')"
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
  umask 077

  # shellcheck disable=SC2174
  mkdir -m 0700 -p ./runtime/secrets ./runtime/certs

  PATH="/bin:/usr/sbin:/usr/bin"
  for pass_file in admin.pass admin.htpass metastore.pass; do
    if   [[ "${pass_file}" =~ .htpass$ ]]; then
      htpasswd -nBiC 10 "${pass_file%%.htpass}" < "./runtime/secrets/${pass_file/.htpass/.pass}" >| "./runtime/secrets/${pass_file}"
    elif [[ "${1:-null}" == '--force' || ! -e "./runtime/secrets/${pass_file}" ]]; then
      generate_secret >| "./runtime/secrets/${pass_file}"
    fi
  done
}

main "$@"
