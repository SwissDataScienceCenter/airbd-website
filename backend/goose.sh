#!/bin/sh
set -eu

# NOTE: The password is used as-is in the PostgreSQL connection URL.
# It must therefore contain only URL-safe characters (or be percent-encoded).

PASSWORD_FILE="${POSTGRES_PASSWORD_FILE:-/run/secrets/db.pass}"

if [ ! -r "$PASSWORD_FILE" ]; then
    echo "Cannot read PostgreSQL password secret: $PASSWORD_FILE" >&2
    exit 1
fi

POSTGRES_PASSWORD="$(cat "$PASSWORD_FILE")"

if [ -z "$POSTGRES_PASSWORD" ]; then
    echo "PostgreSQL password secret is empty" >&2
    exit 1
fi

export GOOSE_DBSTRING="host=metastore port=5432 user=metastore password='${POSTGRES_PASSWORD}' dbname=airbd sslmode=disable"
export GOOSE_DRIVER="postgres"
export GOOSE_MIGRATION_DIR="/app/db/migrations"

unset PASSWORD_FILE POSTGRES_PASSWORD

exec goose "$@"
