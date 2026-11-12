# AIR.BD Stack Deployment

## Prerequisites

The following tools are required to deploy the AIR.BD stack:

- A running Docker daemon.
- Bash 3.3 or later.
- Apache htpasswd.


Since the repository is private, you must authenticate with _ghcr.io_ before pulling images.
You need a [GitHub PAT](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) with `read:packages` permission.

```bash
cat "YOUR_GITHUB_TOKEN_FILE.PAT" | docker login ghcr.io -u "YOUR_GITHUB_USERNAME" --password-stdin
```


## Configuration

The stack can be deployed in one of two modes:

- Development mode (_dev_): Intended for local development and testing.
- Production mode (_prod_): Intended for deployment on a machine or cluster accessible over the public internet.

The main differences between the two modes are certificate management and the availability of development tools:

- Development mode uses self-signed certificates and allows localhost as a valid domain name. It also exposes a Swagger UI at the /swagger path, which can be used to explore and test the backend APIs.
- Production mode uses Let's Encrypt to automatically manage TLS certificates and requires a publicly accessible domain name.

The deployment relies on two separate configuration files: one for the Docker Swarm cluster and another for the application stack.

### Docker Swarm Cluster Configuration

The stack can be deployed using either Docker Swarm or Docker Compose. If you are deploying with Docker Swarm, proceed with this section; otherwise, you can skip it.

The cluster configuration defines the nodes participating in the Docker Swarm cluster, including their respective roles and placement labels.

The configuration is loaded at runtime from _./runtime/cluster/nodes.in._ If this file does not exist, the deployment falls back to the default configuration provided in [_./configs/cluster/nodes.ini_](./configs/cluster/nodes.ini), which contains a minimal working setup.

Each non-empty line defines a cluster node using the following format:

```text
hostname [manager] [sudo:user] [labels:label1,...]
```

The following rules apply:

- Empty lines and lines starting with # are ignored.
- The first node in the configuration is always assigned the manager role.
- Subsequent nodes are assigned the worker role by default. Add the manager flag to assign a manager role explicitly.
- The optional sudo:user field specifies the user account to use when executing commands requiring elevated privileges.
- The optional labels field defines a comma-separated list of node labels used to enforce Docker Swarm placement constraints.

The following labels are required by the stack:

- ws
- store

### Application Stack Configuration

The application stack is configured through environment variables defined in the _.env_ file. An example configuration is provided in [_env.example_](./env.example).

The following table describes the available configuration variables:

| Variable | Description | Example | Default |
| - | - | - | - |
| ENVIRON | Deployment mode. Use _dev_ for local development and testing, or _prod_ for production deployments. | _dev_ | Required |
| ACME_EMAIL | Email address used by Let's Encrypt for certificate registration and expiration notifications. | changeme@acme.com | Required in production mode |
| DOMAIN | Domain name used to access the server and generate its TLS certificate. Use localhost in development mode. | localhost | Required
| IPv4 | Optional IPv4 address to include in the server certificate's Subject Alternative Names (SAN). | 127.0.0.1 | No default
| IPv6 | Optional IPv6 address to include in the server certificate's Subject Alternative Names (SAN). | ::1 | No default
| WS_PORT | Published port number used to expose the web service. | 443 | 443

To get started, copy the example file to .env and adjust the values to match your environment.

**Notes:**
- _ENVIRON_, _DOMAIN_, and _ACME_EMAIL_ must be configured according to the deployment environment. _ACME_EMAIL_ is only required in production mode.
- _IPv4_ and _IPv6_ are optional and can be omitted if no additional IP addresses need to be included in the certificate.
- _WS_PORT_ defaults to 443 if not explicitly configured.

## Deployment

Deployment involves the following steps:

1. Configure the environment as described above.
2. Generate the required passwords and authentication files:
```bash
./scripts/gen-secrets.sh
```
3. Development only (_dev_): generate the self-signed CA and server certificates:
```bash
./scripts/gen-certs.sh
```
4. Optional - Docker Swarm: To deploy the application using Docker Swarm instead of Docker Compose,
initialize and configure the Swarm cluster:
```bash
./scripts/swarm-up.sh
```
If this step is skipped, Docker Compose is used by default.

5. Deploy the application stack. The application automatically applies all pending database schema migrations during startup:
```bash
./scripts/stack-up.sh
```

6. Initialize and apply all pending database schema migrations.
```bash
./scripts/migrate.sh
```

To remove the application stack and tear down the Docker Swarm cluster, run the following scripts, respectively:

```bash
./scripts/stack-down.sh
```
```bash
./scripts/swarm-down.sh
```


