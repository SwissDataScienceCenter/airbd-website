BIN=catalog
IMAGE_TAG?=latest

API_SPECS=./api/apispec.yaml

.PHONY: help
help:
	@echo "check-lint:    run golangci linter"
	@echo "check-vuln:    check for vulnerabilities"
	@echo "check-oapi:    check api conformance with openapi specs"
	@echo "check-all:     run all checks"
	@echo "image-build:   build docker image"
	@echo "gen-oapi:      regenerate ./internal/oapi code from openapi"
	@echo "gen-sqlc:      regenerate ./internal/db/sqlc code from internal/db/queries"
	@echo "clean:         remove build"

.PHONY: check-lint
check-lint:
	@golangci-lint run ./...

.PHONY: check-vuln
check-vuln:
	@govulncheck --show verbose ./...

.PHONY: check-api
check-oapi: $(API_SPECS)
	@docker run --rm -w /api \
		-v ./oapi-gen.yaml:/cfg/oapi-gen.yaml \
		-v "$(dir $(abspath $<))":/api \
		hidori/oapi-codegen \
		--config /cfg/oapi-gen.yaml "$(notdir $<)" > /dev/null 2>&1 \
		|| echo "Error: invalid openapi." >&2

.PHONY: check-all
check-all: check-lint check-vuln

.PHONY: build
build:
	@go build -o build/$(BIN) ./cmd/app

.PHONY: clean
clean:
	@rm -rf build

.PHONY: image-build
image-build: check-lint
	@docker buildx build -t ghcr.io/swissdatasciencecenter/airbd-website-backend:$(IMAGE_TAG) .

.PHONY: gen-oapi
gen-oapi: ./internal/oapi/server.go

./internal/oapi/server.go: $(API_SPECS) oapi-gen.yaml
	@docker run --rm -w /api \
		-v ./oapi-gen.yaml:/cfg/oapi-gen.yaml \
		-v $(dir $(abspath $<)):/api hidori/oapi-codegen \
		--config /cfg/oapi-gen.yaml $(notdir $<) > $@

.PHONY: gen-sqlc
gen-sqlc:
	@sqlc generate
