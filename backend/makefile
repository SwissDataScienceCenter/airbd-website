BIN=catalog
IMAGE_TAG?=latest

API_SPECS=./api/apispec.yaml

# Dependency licenses compatible with this project's Apache-2.0 license.
# Review a license's terms before adding it here.
GO_LICENSES=go run github.com/google/go-licenses/v2@v2.0.1
ALLOWED_LICENSES=Apache-2.0,MIT,ISC,BSD-2-Clause,BSD-3-Clause,0BSD,MPL-2.0,Unlicense,CC0-1.0

SHELLCHECK := $(shell command -v shellcheck || echo 'printf ".... SKIP %s\\n"' )

# Workaround if you get "operation not supported" while creating docker.sock:
# TESTCONTAINERS_DOCKER_SOCKET_OVERRIDE=/var/run/docker.sock make test

.PHONY: help
help:
	@echo "check-fmt:       check go formatting"
	@echo "check-lint:      run golangci linter"
	@echo "check-vuln:      check for vulnerabilities"
	@echo "check-oapi:      check api conformance with openapi specs"
	@echo "check-shell:     check shell conformance of .sh files"
	@echo "check-licenses:  check dependency licenses are Apache-2.0 compatible"
	@echo "report-licenses: list dependency licenses"
	@echo "check-all:       run all checks"
	@echo "image-build:     build docker image"
	@echo "gen-oapi:        regenerate ./internal/oapi code from openapi"
	@echo "gen-sqlc:        regenerate ./internal/db/sqlc code from internal/db/queries"
	@echo "gen-test:        generate API expectations file for sample catalog (must be validated)"
	@echo "test:            run backend tests (needs docker)"
	@echo "test-api:        test backend API against expectations"
	@echo "clean:           remove build"

.PHONY: check-fmt
check-fmt:
	@test -z "$$(gofmt -l .)" || { gofmt -l .; echo "Error: files above need gofmt." >&2; exit 1; }

.PHONY: check-lint
check-lint:
	@golangci-lint run ./...

.PHONY: check-shell
check-shell:
	@find . -name '*.sh' -print -exec $(SHELLCHECK) \{\} \;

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

.PHONY: check-licenses
check-licenses:
	@$(GO_LICENSES) check ./... --ignore $(BIN) --allowed_licenses=$(ALLOWED_LICENSES)

.PHONY: report-licenses
report-licenses:
	@$(GO_LICENSES) report ./... --ignore $(BIN)

.PHONY: check-all
check-all: check-fmt check-lint check-licenses check-shell check-vuln

.PHONY: build
build:
	@go build -o build/$(BIN) ./cmd/app

.PHONY: clean
clean:
	@rm -rf build

.PHONY: image-build
image-build: check-lint
	@docker buildx build --tag ghcr.io/swissdatasciencecenter/airbd-website-backend:$(IMAGE_TAG) .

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

.PHONY: test
test:
	@go test ./...

.PHONY: test-api
test-api:
	@cd ./test && ./test-api.sh

.PHONY: gen-test
gen-test: ../seed/catalog.json
	@cd ./test && ./test-api.sh --create
	@echo "Expected values generated from $(<), please review ./test/ci/expected.sha256 and ./test/ci/snapshots."
