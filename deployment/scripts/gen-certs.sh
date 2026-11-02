#!/bin/bash

usage() {
	cat <<-EOF
	Usage: gen-certs.sh

    Generate the signing CA and server certificates.

    Certificates are written to ./runtime/certs/, and their corresponding private keys (.key files) are stored in ./runtime/secrets/.
    The existing CA certificate and private key are preserved. Server certificates and their private keys are regenerated.

    Prerequisites:
    - DOMAIN must be defined in the .env file.
	EOF
}

generate_selfsigned_ca() {
  if [[ -e ./runtime/certs/ca.crt && -e ./runtime/secrets/ca.key ]]; then
    echo "Reuse CA"
    return
  fi

  openssl ecparam -name prime256v1 -genkey -noout \
    -out ./runtime/secrets/ca.key

  openssl req -x509 -new -sha256 -days 3650 \
    -key ./runtime/secrets/ca.key \
    -out ./runtime/certs/ca.crt \
    -subj "/CN=Local Development CA" \
    -addext "basicConstraints=critical,CA:TRUE" \
    -addext "keyUsage=critical,keyCertSign,cRLSign"
}

generate_certs() {
  local san="DNS:${DOMAIN}"

  if [[ -n "${IPv4:-}" ]]; then
    san+=",IP:${IPv4}"
  fi

  if [[ -n "${IPv6:-}" ]]; then
    san+=",IP:${IPv6}"
  fi

  openssl ecparam -name prime256v1 -genkey -noout \
    -out ./runtime/secrets/traefik.key

  openssl req -new \
    -key ./runtime/secrets/traefik.key \
    -out ./runtime/secrets/traefik.csr \
    -subj "/CN=${DOMAIN}"

  openssl x509 -req -sha256 -days 365 \
    -in ./runtime/secrets/traefik.csr \
    -CA ./runtime/certs/ca.crt \
    -CAkey ./runtime/secrets/ca.key \
    -CAcreateserial \
    -out ./runtime/certs/traefik.crt \
    -extfile <(printf '%s\n' \
      "subjectAltName=${san}" \
      "basicConstraints=critical,CA:FALSE" \
      "keyUsage=critical,digitalSignature" \
      "extendedKeyUsage=serverAuth")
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

  # shellcheck disable=SC2174
  mkdir -m 0700 -p ./runtime/secrets ./runtime/certs

  generate_selfsigned_ca
  generate_certs
}

main "$@"
