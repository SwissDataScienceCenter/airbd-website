#!/usr/bin/env bash

declare -r COMPOSE_PROJECT=test-api
declare -r COMPOSE_FILE=test-api.yaml
declare -r COMPOSE=(docker compose -p "$COMPOSE_PROJECT" -f "$COMPOSE_FILE")
declare -r API_BASE_URL=http://localhost:8080

export POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(openssl rand -hex 32)

# shellcheck disable=SC2329
get_expected_hash() {
	awk -v name="${1}" '$1 == name { print $2; exit }' expected.sha256
}

# shellcheck disable=SC2329
check_hash() {
	local -r name="$1"
	local -r actual="$2"
	local -r snapshot="snapshots/${name}.json"
	local actual_hash
	local expected_hash

	actual_hash=$(printf '%s' "${actual}" | sha256sum | cut -d ' ' -f 1)

	if (( create )); then
		mkdir -p snapshots
		printf '%-40s %s\n' "${name}" "${actual_hash}" >> hashes.tsv
		printf 'CREATE %-40s %s\n' "${name}" "${actual_hash}"
		printf '%s\n' "${actual}" > "${snapshot}"
		return 0
	fi

	expected_hash=$(get_expected_hash "${name}")

	if [[ "${expected_hash}" == "${actual_hash}" ]]; then
		printf 'PASS %-40s %s\n' "${name}" "${actual_hash}"
		return 0
	fi

	printf 'DIFF %-40s %s (expect: %s)\n' "${name}" "${actual_hash}" "${expected_hash:-MISSING}"

	if [[ -f "${snapshot}" ]]; then
		git diff \
			--src-prefix=expected@ \
			--dst-prefix=actual@ \
			--no-index \
			--color=always \
			--word-diff=color \
			"${snapshot}" \
			<(printf '%s\n' "$actual") || true
	fi

	return 1
}

# shellcheck disable=SC2329
normalize_json() {
	jq -cS 'del(.id, .updated_at)'
}

# shellcheck disable=SC2329
normalize_collection() {
	jq -cS 'with_entries(.value |= map(del(.id, .updated_at))) '
}

# shellcheck disable=SC2329
normalize_maps() {
	jq -cS 'with_entries(.value |= (map({key: .name, value: .id}) | from_entries))'
}

# shellcheck disable=SC2329
cleanup() {
	rm -f hashes.tsv
	"${COMPOSE[@]}" down -v --remove-orphans
}

# shellcheck disable=SC2329
test_health() (
	curl --fail --silent --show-error "${API_BASE_URL}/health" > /dev/null || exit 1
	exit 0
)

# shellcheck disable=SC2329
test_ready() (
	local response
	local -i n=15

	while (( n > 0 )); do
		if response=$(curl --fail --silent --show-error \
			"${API_BASE_URL}/ready") &&
			jq -e '.databaseVersion == 1' <<< "$response" > /dev/null; then
			exit 0
		fi

		sleep 1
		(( n-- ))
	done

	exit 1
)

# shellcheck disable=SC2329
test_filter() {
	local -r name="$1"
	local -r endpoint="$2"
	local -r filter="$3"
	local actual

	actual=$(curl --fail --silent --show-error --get \
		--data-urlencode "filter=${filter}" \
		"${API_BASE_URL}${endpoint}" | normalize_collection) || return 1

	check_hash "$name" "$actual"
}

# shellcheck disable=SC2329
test_datasets_id() (
	local actual
	local datasets
	local maps

	datasets=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets") || exit 1
	maps=$(jq -cS '
		.results | map({key: .slug, value: .id}) | from_entries
	' <<< "${datasets}")

	while read -r slug id; do
		actual=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets/${id}"|normalize_json) || exit 1
		check_hash "${slug}" "${actual}" || exit 1
	done < <(jq -r 'to_entries[] | "\(.key) \(.value)"' <<< "$maps")
)

# shellcheck disable=SC2329
test_datasets() (
	local actual

	actual=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets" | normalize_collection) || exit 1

	check_hash "get-all-datasets" "${actual}"
)

# shellcheck disable=SC2329
test_datasets_filter() (
	local -r prefix="datasets-filter"
	local -a filter
	local actual
	local facets
	local maps

	local age_groups
	local conditions
	local modalities
	local stimulations
	local tasks

	facets=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets/facets") || exit 1
	maps=$(normalize_maps <<< "$facets")
	age_groups=$(jq -cS '.age_groups' <<< "${maps}")
	conditions=$(jq -cS '.conditions' <<< "${maps}")
	stimulations=$(jq -cS '.stimulations' <<< "${maps}")
	modalities=$(jq -cS '.modalities' <<< "${maps}")
	tasks=$(jq -cS '.tasks' <<< "${maps}")

	# Test - one age group
	filter=("$(jq -cnS --argjson age_groups "${age_groups}" '
		{
			age_groups: [$age_groups["Child (0-17)"]]
		}
	')")

	# Test - age group union
	filter+=("$(jq -cnS --argjson age_groups "${age_groups}" '
		{
			age_groups: [$age_groups["Child (0-17)"], $age_groups["Adult (18-64)"]]
		}
	')")

	# Test - two non-mutually exclusive modalities
	filter+=("$(jq -cnS --argjson modalities "${modalities}" '
		{
			modalities: [$modalities["EMG"], $modalities["EEG"]]
		}
	')")

	# Test - two mutually exclusive modalities
	filter+=("$(jq -cnS --argjson modalities "${modalities}" '
		{
			modalities: [$modalities["ECoG"], $modalities["EEG"]]
		}
	')")

	# Test - one stimulation
	filter+=("$(jq -cnS --argjson stimulations "${stimulations}" '
		{
			stimulations: [$stimulations["TMS"]]
		}
	')")

	# Test - two mutually exclusive stimulations
	filter+=("$(jq -cnS --argjson stimulations "${stimulations}" '
		{
			stimulations: [$stimulations["FES"], $stimulations["TMS"]]
		}
	')")

	# Test - one task
	filter+=("$(jq -cnS --argjson tasks "${tasks}" '
		{
			tasks: [$tasks["Sleep"]]
		}
	')")

	# Test - two non-mutually exclusive tasks
	filter+=("$(jq -cnS --argjson tasks "${tasks}" '
		{
			tasks: [$tasks["Rest, eyes open"], $tasks["Rest, eyes closed"]]
		}
	')")

	# Test - one condition
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"]]
		}
	')")

	# Test - two non-mutually exclusive conditions
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"], $conditions["Insomnia"]]
		}
	')")

	# Test - two mutually exclusive condition
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"], $conditions["Stroke"]]
		}
	')")

	# Test - non-mutually exclusive facets
	filter+=("$(jq -cnS --argjson age_groups "${age_groups}" --argjson modalities "${modalities}" '
		{
			age_groups: [$age_groups["Child (0-17)"]],
			modalities: [$modalities["EMG"], $modalities["EEG"]]
		}
	')")

	for ((i=0; i<${#filter[@]}; i++)); do
		test_filter "$(printf '%s-%02d' "${prefix}" "${i}")" "/api/v1/datasets" "${filter[$i]}" || exit 1
	done
)

# shellcheck disable=SC2329
test_facets() (
	local actual

	actual=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets/facets" | normalize_collection) || exit 1

	check_hash "get-all-facets" "$actual"
)

# shellcheck disable=SC2329
test_facets_filter() (
	local -r prefix="facets-filter"
	local -a filter
	local actual
	local facets
	local maps

	local age_groups
	local conditions
	local modalities
	local stimulations
	local tasks

	facets=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets/facets") || exit 1
	maps=$(normalize_maps <<< "$facets")
	age_groups=$(jq -cS '.age_groups' <<< "${maps}")
	conditions=$(jq -cS '.conditions' <<< "${maps}")
	stimulations=$(jq -cS '.stimulations' <<< "${maps}")
	modalities=$(jq -cS '.modalities' <<< "${maps}")
	tasks=$(jq -cS '.tasks' <<< "${maps}")

	# Test - one age group
	filter=("$(jq -cnS --argjson age_groups "${age_groups}" '
		{
			age_groups: [$age_groups["Child (0-17)"]]
		}
	')")

	# Test - age group union
	filter+=("$(jq -cnS --argjson age_groups "${age_groups}" '
		{
			age_groups: [$age_groups["Child (0-17)"], $age_groups["Adult (18-64)"]]
		}
	')")

	# Test - two non-mutually exclusive modalities
	filter+=("$(jq -cnS --argjson modalities "${modalities}" '
		{
			modalities: [$modalities["EMG"], $modalities["EEG"]]
		}
	')")

	# Test - two non-mutually exclusive modalities
	filter+=("$(jq -cnS --argjson modalities "${modalities}" '
		{
			modalities: [$modalities["ECoG"], $modalities["EEG"]]
		}
	')")

	# Test - one stimulation
	filter+=("$(jq -cnS --argjson stimulations "${stimulations}" '
		{
			stimulations: [$stimulations["TMS"]]
		}
	')")

	# Test - two mutually exclusive stimulations
	filter+=("$(jq -cnS --argjson stimulations "${stimulations}" '
		{
			stimulations: [$stimulations["FES"], $stimulations["TMS"]]
		}
	')")

	# Test - one task
	filter+=("$(jq -cnS --argjson tasks "${tasks}" '
		{
			tasks: [$tasks["Sleep"]]
		}
	')")

	# Test - two non-mutually exclusive tasks
	filter+=("$(jq -cnS --argjson tasks "${tasks}" '
		{
			tasks: [$tasks["Rest, eyes open"], $tasks["Rest, eyes closed"]]
		}
	')")

	# Test - one condition
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"]]
		}
	')")

	# Test - two non-mutually exclusive conditions
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"], $conditions["Insomnia"]]
		}
	')")

	# Test - two mutually exclusive condition
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"], $conditions["Stroke"]]
		}
	')")

	# Test - non-mutually exclusive facets
	filter+=("$(jq -cnS --argjson age_groups "${age_groups}" --argjson modalities "${modalities}" '
		{
			age_groups: [$age_groups["Child (0-17)"]],
			modalities: [$modalities["EMG"], $modalities["EEG"]]
		}
	')")

	for ((i=0; i<${#filter[@]}; i++)); do
		test_filter "$(printf '%s-%02d' "${prefix}" "${i}")" "/api/v1/datasets/facets" "${filter[$i]}" || exit 1
	done
)

generate_expected() {
    local tmp

    tmp=$(mktemp) || return 1

    if ! sort -t "$(printf '\t')" -k1,1 hashes.tsv > "$tmp"; then
        rm -f "$tmp"
        return 1
    fi

    if ! mv "$tmp" expected.sha256; then
        rm -f "$tmp"
        return 1
    fi

    printf '\nGenerated expected.sha256\n'
}

run_test() {
	local -r name="${1}"
	shift

	if "$@"; then
		pass+=1
		[[ "${name}" != '-' ]] && printf "PASS %s\n" "${name}"
	else
		fail+=1
		[[ "${name}" != '-' ]] && printf "FAIL %s\n" "${name}"
	fi

	return 0
}

main() {
	set -aeuo pipefail
	trap cleanup EXIT

	"${COMPOSE[@]}" up --build -d --wait --wait-timeout 90

	local -i fail=0
	local -i pass=0
	local -i verbose=0
	local -i create=0

	if [[ "${1:-x}" == "--verbose" ]]; then
		verbose=1
		shift
	fi

	if [[ "${1:-x}" == "--create" ]]; then
		create=1
		rm -f hashes.tsv
		shift
	fi

	printf -- "-----------------------------------------------------\n"
	run_test health  test_health
	run_test ready   test_ready
	run_test -	   test_facets
	run_test -	   test_facets_filter
	run_test -	   test_datasets
	run_test -	   test_datasets_filter
	run_test -	   test_datasets_id
	printf -- "-----------------------------------------------------\n"

	printf "Failed: %d\nPassed: %d\n" "${fail}" "${pass}"

	if (( fail > 0 )); then
		if (( create || verbose )); then
			printf "No expectations generated.\n"
		fi
		exit 1
	fi

	if (( create )); then
		generate_expected || exit 1
	fi

	exit 0
}

main "$@"
