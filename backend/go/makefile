PKGS=catalog

API_SPECS=../../deployment/api/apispec.yaml
DIR := $(dir $(abspath $(lastword $(MAKEFILE_LIST))))

.PHONY: check-lint
check-lint: $(PKGS)
	for pkg in $^; do cd "$(DIR)/$${pkg}"; golangci-lint run ./...; done

.PHONY: check-vuln
check-vuln: $(PKGS)
	for pkg in $^; do govulncheck -C "$${pkg}" --show verbose ./...; done

.PHONY: check-all
check-all: check-lint check-vuln

.PHONY: build
build: $(PKGS)
	for pkg in $^; do go build -C "$${pkg}" -o "../build/$${pkg}" "app/main.go"; done

.PHONY: clean
clean:
	rm -rf build

.PHONY: gen-oapi
gen-oapi: ./catalog/internal/oapi/server.go

./%/internal/oapi/server.go: $(API_SPECS) oapi-gen.yaml
	set -euC && docker run --rm -w /api \
		-v ./oapi-gen.yaml:/cfg/oapi-gen.yaml \
		-v $(dir $<):/api hidori/oapi-codegen \
		--config /cfg/oapi-gen.yaml $(notdir $<) > $@

