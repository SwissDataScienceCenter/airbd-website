IMAGE_TAG?=latest
LOCALE?=de_CH
SEED?=42

.PHONY: image-build
image-build:
	docker buildx build -t ghcr.io/swissdatasciencecenter/airbd-website-seed:$(IMAGE_TAG) .

.PHONY: seed
seed:
	docker run \
		--volume ../deployment/runtime/secrets/metastore.pass:/run/secrets/db.pass \
		--volume ./catalog.json:/app/catalog.json \
		--network airbd_net \
		--rm ghcr.io/swissdatasciencecenter/airbd-website-seed:$(IMAGE_TAG) \
		python3 /app/seed-datasets.py
