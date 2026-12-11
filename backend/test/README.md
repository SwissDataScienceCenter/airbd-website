# Go API integration tests

This is a Go implementation of the HTTP/snapshot tests in the supplied
`test_api.sh`. Docker Compose remains orchestrated by Bash; Go exercises the
running API.

## Layout

- `test_api.sh`: starts and stops the Compose environment, then invokes Go tests.
- `ci/integration_test.go`: HTTP tests, dynamic filter construction,
  normalization, snapshots, SHA-256 index, and Git diff.
- `ci/expected.sha256`: expected snapshot hashes (copy your existing file).
- `ci/snapshots/*.json`: normalized JSON snapshots (copy your existing directory).

## Run

```sh
./test_api.sh
```

Regenerate snapshots:

```sh
./test_api.sh --create
```

The test runner writes snapshot files and replaces `ci/expected.sha256`
only if all tests pass. It uses Git to display snapshot diffs.

## Notes

- No third-party Go dependencies are required.
- The readiness check expects `databaseVersion` to be the JSON number `1`.
- Response shapes and filter names are based on the supplied Bash script.
- Filter snapshot names preserve the original numbering (`datasets-filter-00`, etc.).
- Collection normalization intentionally mirrors the original jq expression:
  every top-level property must be an array of objects, from which `id` and
  `updated_at` are removed.
- The Go tests run from the `ci` package directory, so the snapshot
  paths are relative to `ci/`.
