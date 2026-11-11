IMAGE_TAG?=latest
CATALOG?=catalog.json

.PHONY: image-build
image-build:
	docker buildx build -t ghcr.io/swissdatasciencecenter/airbd-website-seed:$(IMAGE_TAG) .

.PHONY: seed
seed:
	@test -f "$(abspath $(CATALOG))" || { echo "Error: catalog '$(abspath $(CATALOG))' not found." >&2; exit 1; }
	docker run \
		--volume ../deployment/runtime/secrets/metastore.pass:/run/secrets/db.pass \
		--volume "$(abspath $(CATALOG))":/app/catalog.json \
		--network airbd_net \
		--rm ghcr.io/swissdatasciencecenter/airbd-website-seed:$(IMAGE_TAG) \
		python3 /app/seed-datasets.py
