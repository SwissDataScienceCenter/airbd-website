IMAGE_TAG?=latest
CATALOG?=$(abspath ./catalog.json)
#DOCKER_PREFIX?=
ENV_FILE=$(abspath ../deployment/.env)
SHELL=bash

.PHONY: image-build
image-build:
	$(DOCKER_PREFIX) docker buildx build -t ghcr.io/swissdatasciencecenter/airbd-website-seed:$(IMAGE_TAG) .

.PHONY: pull
pull: resolved.seed.yaml
	$(DOCKER_PREFIX) docker compose --file $< pull

.PHONY: seed
seed: resolved.seed.yaml
	@test -f "$(abspath $(CATALOG))" || { echo "Error: catalog '$(abspath $(CATALOG))' not found." >&2; exit 1; }
	set -a && . $(ENV_FILE) && \
	if [[ "$$($${DOCKER_PREFIX} docker info --format '{{.Swarm.ControlAvailable}}')" == 'true' ]]; then \
	  $${DOCKER_PREFIX} docker stack deploy --detach --compose-file $< airbd ; \
	else \
	  $${DOCKER_PREFIX} docker compose --project-name airbd --file $< up --detach ; \
	fi

resolved.%.yaml: %.yaml $(ENV_FILE)
	set -a && . $(ENV_FILE) && CATALOG=$(CATALOG) docker stack config --compose-file $(abspath $<) > $@
