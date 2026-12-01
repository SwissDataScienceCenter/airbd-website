# AIR.BD Deployment Guide

This directory contains the deployment configuration and scripts for running the AIR.BD stack in either development or production mode.

⚠️ The production environment is currently a placeholder. The final production setup will depend on the target deployment context, which is not fully defined yet.

## Prerequisites

Before deploying, make sure the following are available on the target machine:

- Docker daemon running
- Bash 3.3 or newer
- `htpasswd` from the Apache tools package
- A GitHub PAT with `read:packages` permission to access the private container registry

Authenticate Docker with GitHub Container Registry before pulling any images:

```bash
cat "YOUR_GITHUB_TOKEN_FILE.PAT" | docker login ghcr.io -u "YOUR_GITHUB_USERNAME" --password-stdin
```

## Deployment modes

The stack supports two modes:

- Development mode (`dev`): intended for local development and testing
- Production mode (`prod`): intended for public-facing deployments

### Development mode

- Uses self-signed certificates
- Allows `localhost` as a valid domain name
- Exposes a Swagger UI at `/swagger`
- Best suited for local testing and API exploration

### Production mode

- Uses Let's Encrypt for automatic TLS certificate management
- Requires a publicly reachable domain name
- Best suited for internet-facing deployments

## Configuration

Deployment uses two main configuration layers:

1. Docker Swarm cluster configuration
2. Application stack environment configuration

### 1) Docker Swarm cluster configuration

If you are deploying with Docker Swarm, define the cluster members and their roles in the swarm node file.

The runtime configuration is loaded from `./runtime/cluster/nodes.ini`. If that file does not exist, the deployment falls back to the default configuration in [./configs/cluster/nodes.ini](./configs/cluster/nodes.ini).

Each non-empty line follows this format:

```text
hostname [manager] [sudo:user] [labels:label1,...]
```

Rules:

- Empty lines and lines starting with `#` are ignored
- The first node is always the manager
- Additional nodes are workers unless marked with `manager`
- `sudo:user` is optional and used for privileged commands
- `labels` is optional and can constrain placement of services

The stack requires these labels:

- `ws`
- `store`

If you are not using Docker Swarm, you can skip this step and let the stack fall back to Docker Compose.

### 2) Application environment configuration

The application stack reads its settings from a `.env` file. A template is provided in [./env.example](./env.example).

Create your own environment file from the example:

```bash
cp env.example .env
```

Then adjust the values to match your deployment environment.

| Variable | Description | Example | Required |
| --- | --- | --- | --- |
| `ENVIRON` | Deployment mode: `dev` or `prod` | `dev` | Yes |
| `ACME_EMAIL` | Email used by Let's Encrypt for certificate registration | `changeme@acme.com` | Yes in production |
| `DOMAIN` | Primary domain name for the stack | `localhost` | Yes |
| `IPv4` | Optional IPv4 SAN to include in the certificate | `127.0.0.1` | No |
| `IPv6` | Optional IPv6 SAN to include in the certificate | `::1` | No |
| `WS_PORT` | Published port for the web service | `443` | No, defaults to `443` |
| `IMAGE_TAG` | Tag used for deployed container images | `latest` | No, defaults to `latest` |

Notes:

- `ENVIRON`, `DOMAIN`, and `ACME_EMAIL` must match the target environment.
- `ACME_EMAIL` is only required when `ENVIRON=prod`.
- `IPv4` and `IPv6` are optional if no extra IP addresses need to be included in the certificate.

## Deployment workflow

Follow these steps in order.

### 1. Prepare secrets and credentials

Generate the password and auth files required by the stack:

```bash
./scripts/gen-secrets.sh
```

This creates the credentials and access files used by the stack at runtime.

### 2. Generate certificates for development mode

If you are deploying in `dev` mode, generate the local CA and self-signed certificates:

```bash
./scripts/gen-certs.sh
```

This step is not required in `prod` mode because Let's Encrypt handles TLS automatically.

### 3. Initialize Docker Swarm (optional)

If you want to deploy with Docker Swarm rather than Docker Compose, initialize and configure the swarm:

```bash
./scripts/swarm-up.sh
```

If this step is skipped, the stack deploys with Docker Compose by default.

### 4. Deploy the stack

Start the application stack:

```bash
./scripts/stack-up.sh
```

This script also applies the database schema migrations automatically at startup if needed.

## Removing the deployment

To tear down the application stack:

```bash
./scripts/stack-down.sh
```

To remove the Docker Swarm cluster configuration:

```bash
./scripts/swarm-down.sh
```

## Kubernetes (Helm)

A Helm chart lives in [./helm](./helm). It deploys the frontend, the backend and (optionally) a single-instance PostgreSQL. HTTP(S) terminates at the cluster's ingress controller, so Traefik is not part of the chart. The Ingress routes `/api/v1` to the backend (which serves the API under that prefix) and everything else to the frontend.

Create a pull secret for the private GHCR images:

```bash
kubectl create secret docker-registry ghcr-pull --docker-server=ghcr.io \
  --docker-username=YOUR_GITHUB_USERNAME --docker-password="$(cat YOUR_GITHUB_TOKEN_FILE.PAT)"
```

Install with the bundled database (dev/test):

```bash
helm upgrade --install airbd ./helm \
  --set 'imagePullSecrets[0].name=ghcr-pull' \
  --set ingress.className=traefik \
  --set ingress.host=airbd.example.org \
  --set postgres.bundled.enabled=true
```

The DB password is generated once into the `<fullname>-db` Secret (`airbd-db` for a release named `airbd`) and kept across upgrades and uninstalls.

Install against an external database:

```bash
kubectl create secret generic airbd-db --from-literal=password='...'
helm upgrade --install airbd ./helm \
  --set 'imagePullSecrets[0].name=ghcr-pull' \
  --set ingress.host=airbd.example.org \
  --set postgres.external.host=db.example.org \
  --set postgres.auth.existingSecret=airbd-db
```

Released versions of the chart are published to GHCR on every `X.Y.Z` tag, with the chart version and image tags both set to the release version. To install a release instead of the local chart:

```bash
cat "YOUR_GITHUB_TOKEN_FILE.PAT" | helm registry login ghcr.io -u "YOUR_GITHUB_USERNAME" --password-stdin
helm upgrade --install airbd oci://ghcr.io/swissdatasciencecenter/charts/airbd --version X.Y.Z \
  --set 'imagePullSecrets[0].name=ghcr-pull' \
  --set ingress.host=airbd.example.org
```

See [./helm/values.yaml](./helm/values.yaml) for all options (image tags, TLS, resources, scheduling). Database migrations are applied by the backend on startup.

## Useful notes

- The deployment script automatically renders any `.template` files using environment variables before starting the stack.
- `stack-up.sh` checks whether Docker Swarm is active. If it is, it uses `docker stack deploy`; otherwise it falls back to `docker compose up`.
- For production deployments, make sure the target domain resolves correctly and is reachable from the internet before starting the stack.


