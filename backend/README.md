# AIR.BD Backend Developer Guide

## Prerequisites

Before working on the backend, make sure you have the following installed and available in your environment:

- Docker daemon running locally
- Bash 3.3 or newer
- Go [1.27](https://go.dev/doc/install)
- Go sqlc [1.31](https://docs.sqlc.dev/en/latest/)

## Generated code

Some parts of the backend are generated automatically and should not be edited manually. These files are recreated whenever the source specifications change.

### OpenAPI server code

The Go server code in [./internal/oapi](./internal/oapi) is generated from the OpenAPI specification in [./api/apispec.yaml](./api/apispec.yaml). This step requires Docker.

```bash
make gen-oapi
```

### SQL code

The generated Go database layer in [./internal/db/sqlc](./internal/db/sqlc) is derived from the SQL definitions in [./internal/db/queries](./internal/db/queries). The `sqlc` tool must be installed.

```bash
make gen-sqlc
```

## Seeding the catalog

If `SEED_CATALOG_FILE` points at a catalog file in YAML or JSON (same structure as [../seed/catalog.json](../seed/catalog.json)), the backend parses it before connecting to the database (structure, unknown fields, duplicate slugs). Value constraints such as lengths and ranges are left to the database. It then upserts the catalog right after applying migrations and before `/ready` responds. An invalid catalog or a failed seed stops startup. Seeding is idempotent: datasets are matched on `slug`, and lookup entities and links get the same deterministic ids as `seed/seed-datasets.py`. Nothing is deleted. Concurrent replicas are serialized with an advisory lock. The code lives in [./internal/seed](./internal/seed).

In the Helm chart, set `backend.seed.enabled=true` and put the catalog under `backend.seed.catalog`. The chart renders it as YAML into a ConfigMap.

The seed integration tests need an empty, throwaway PostgreSQL:

```bash
docker run --rm -d -p 5432:5432 -e POSTGRES_PASSWORD=test postgres:18.6-alpine
SEED_TEST_DATABASE_URL=postgres://postgres:test@localhost:5432/postgres go test ./internal/seed/
```

## Building the application

To build the backend binary locally:

```bash
make build
```

This produces the executable in `./build/catalog`.

## Building a Docker image

You can build the container image for the backend with:

```bash
make image-build
```

This uses Docker Buildx and tags the image as:

```bash
ghcr.io/swissdatasciencecenter/airbd-website-backend:$(IMAGE_TAG)
```

By default, `IMAGE_TAG` is set to `latest`, but you can override it at build time, for example:

```bash
IMAGE_TAG=v1.2.3 make image-build
```

## Pushing the image to GitHub Container Registry

Because the repository is private, you must authenticate with `ghcr.io` before you can push or pull images.

You need a [GitHub PAT](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) with `write:packages` permission.

```bash
cat "YOUR_GITHUB_TOKEN_FILE.PAT" | docker login ghcr.io -u "YOUR_GITHUB_USERNAME" --password-stdin
```

After logging in, push the image with:

```bash
docker push ghcr.io/swissdatasciencecenter/airbd-website-backend:latest
```

