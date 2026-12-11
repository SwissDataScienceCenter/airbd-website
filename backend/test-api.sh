#!/usr/bin/env bash
COMPOSE_PROJECT=test-api
COMPOSE_FILE=test-api.yaml
COMPOSE=(docker compose -p "$COMPOSE_PROJECT" -f "$COMPOSE_FILE")
API_BASE_URL=http://localhost:8080

export POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(openssl rand -hex 32)

# shellcheck disable=SC2329
cleanup() {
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
test_datasets_id() (
	local actual
	local actual_sha256
	local -a expected_sha256
	local datasets
	local maps
	local -i i

	expected_sha256[0]="1f9aedee107c9f33819076e3dbe06f07b4413229f74e342bea647c8f39b9308f" # ecog-overt-speech
    expected_sha256[1]="5d86155343ea3db190fc9bd70b23d2e2b316177b1664d6a31d39db90ecb8a21a" # motor-imagery-eeg-stroke
	expected_sha256[2]="df6b6e1635cad45d96695979bce6f4bca5d5d4f3f133fbab3f19bdd6fb80b7cb" # paediatric-polysomnography
	expected_sha256[3]="c34c62eb9a425e75a0ac5be96e5a9ea9c56b84c58e0a376f9558d7b29ab2479d" # rest-eeg-emg-parkinsons
	expected_sha256[4]="e210a86bc488a8f00ab7f64d0583dac255c74f7885e910b3c5fc215d3a524c5f" # resting-meg-healthy-ageing
	expected_sha256[5]="51b2748a624137084b629264ca663221b6495645a8e043b2d3f88ff203aac576" # sleep-eeg-depression-insomnia
	expected_sha256[6]="7b82bb10f1c9ecfbc56c0534077aebf9a00c9c72f9b6b8a817830de7b95f3042" # stereo-eeg-presurgical-epilepsy
	expected_sha256[7]="7e639e1c3fe61915eda4c1ae96900b130939e53b92c8173bae155db1bbeebfbb" # surface-emg-spinal-cord-injury
	expected_sha256[8]="e8c4d30bb2b27e7cbef89a6c6f46eee71ee8b99ca5feccee6ac94a0bdc19d03e" # tms-eeg-major-depression

	datasets=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets") || exit 1
	maps=$(jq -cS '
		.results | map({key: .slug, value: .id}) | from_entries
	' <<< "${datasets}")

	i=0

	while read -r slug id; do
		actual=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets/${id}"|jq -cS 'del(.id, .updated_at)') || exit 1
		actual_sha256=$(printf '%s' "$actual" | sha256sum | cut -d ' ' -f 1)

		if [[ "${expected_sha256[$i]}" != "${actual_sha256}" ]]; then
			if (( verbose > 0 )); then
				printf "%s\n" "Datasets are missing, unexpected, or incorrectly ordered"
				printf 'shasum:   expect %s, got %s\n' "${expected_sha256[$i]}" "${actual_sha256}"
				printf 'slug:     %s\n' "${slug}"
				printf 'response: %s\n' "$(echo "${actual}"|jq)"
			fi
			exit "${fail_code}"
		fi
		(( i+=1 ))
	done < <(jq -r 'to_entries[] | "\(.key) \(.value)"' <<< "$maps")
)

# shellcheck disable=SC2329
test_datasets() (
	local expected_json
	local actual

	expected_json='{"results":[{"age_range":{"max":56,"min":15},"conditions":["Epilepsy"],"modalities":["ECoG"],"organizations":["Gondor University Hospitals"],"participants":9,"slug":"ecog-overt-speech","stimulations":[],"tasks":["Reading aloud"],"title":"ECoG during overt speech"},{"age_range":{"max":86,"min":30},"conditions":["Stroke"],"modalities":["EEG","EMG"],"organizations":["Center for Bioengineering"],"participants":48,"slug":"motor-imagery-eeg-stroke","stimulations":[],"tasks":["Imagined movement"],"title":"Motor imagery EEG in stroke rehabilitation"},{"age_range":{"max":18,"min":0},"conditions":[],"modalities":["EEG","EMG"],"organizations":["Gondor University Hospitals"],"participants":210,"slug":"paediatric-polysomnography","stimulations":[],"tasks":["Sleep"],"title":"Paediatric polysomnography"},{"age_range":{"max":86,"min":40},"conditions":["Healthy","Parkinson'"'"'s disease"],"modalities":["EEG","EMG"],"organizations":["Gondor University Hospitals","Rivendell University Hospital"],"participants":95,"slug":"rest-eeg-emg-parkinsons","stimulations":[],"tasks":["Rest, eyes closed","Rest, eyes open"],"title":"Rest EEG and EMG on and off medication in Parkinson'"'"'s disease"},{"age_range":{"max":91,"min":20},"conditions":["Healthy"],"modalities":["EEG","MEG","MRI"],"organizations":["Numenor University Hospital"],"participants":540,"slug":"resting-meg-healthy-ageing","stimulations":[],"tasks":["Rest, eyes closed"],"title":"Resting-state MEG across healthy ageing"},{"age_range":{"max":71,"min":20},"conditions":["Healthy","Insomnia","Major depressive disorder"],"modalities":["EEG","EMG"],"organizations":["University of Gondor"],"participants":180,"slug":"sleep-eeg-depression-insomnia","stimulations":[],"tasks":["Sleep"],"title":"Sleep EEG in depression and insomnia"},{"age_range":{"max":61,"min":15},"conditions":["Epilepsy"],"modalities":["sEEG"],"organizations":["Rivendell University Hospital"],"participants":22,"slug":"stereo-eeg-presurgical-epilepsy","stimulations":[],"tasks":["Clinical monitoring"],"title":"Stereo-EEG in presurgical epilepsy monitoring"},{"age_range":{"min":null},"conditions":["Spinal cord injury"],"modalities":["EMG"],"organizations":["University of Erebor"],"participants":31,"slug":"surface-emg-spinal-cord-injury","stimulations":["FES"],"tasks":["Grasping"],"title":"Surface EMG after spinal cord injury"},{"age_range":{"max":65,"min":20},"conditions":["Major depressive disorder"],"modalities":["EEG"],"organizations":["Gondor University Hospitals"],"participants":40,"slug":"tms-eeg-major-depression","stimulations":["TMS"],"tasks":[],"title":"TMS-EEG excitability in major depression"}]}'
	
	actual=$(curl --fail --silent --show-error \
		"${API_BASE_URL}/api/v1/datasets" | jq -cS 'with_entries(.value |= map(del(.id,.updated_at)))') || exit 1

	if [[ "${expected_json}" != "${actual}" ]]; then
		if (( verbose > 0 )); then
			printf "%s\n" "Dataset are missing, unexpected, or incorrectly ordered"
			printf 'response: %s\n' "${actual}"
			printf -- "------------\n"
			git diff --src-prefix=expected@ --dst-prefix=actual@ --no-index --word-diff=color \
				<(printf '%s\n' "${expected_json}") \
				<(printf '%s\n' "$actual")
		fi
		exit "${fail_code}"
	fi
	exit 0
)

# shellcheck disable=SC2329
test_datasets_filter() (
	local -a expected_sha256
	local -a filter
	local actual
	local actual_sha256
	local facets
	local maps

	local age_groups
	local conditions
	local modalities
	local stimulations
	local tasks

	facets=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets/facets") || exit 1
	maps=$(jq -cS '
		with_entries(.value |= (map({key: .name, value: .id}) | from_entries))
	' <<< "$facets")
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
	expected_sha256=("d8cb7a643b3def585404dd9a21daca41aa3e24bc1dd8609d45ab0260fc7bc1e3")

	# Test - age group union
	filter+=("$(jq -cnS --argjson age_groups "${age_groups}" '
		{
			age_groups: [$age_groups["Child (0-17)"], $age_groups["Adult (18-64)"]]
		}
	')")
	expected_sha256+=("063e096b159397081db08f75f97dbce898bdfd947736b65d7a590b6966eac4e3")

	# Test - two non-mutually exclusive modalities
	filter+=("$(jq -cnS --argjson modalities "${modalities}" '
		{
			modalities: [$modalities["EMG"], $modalities["EEG"]]
		}
	')")
	expected_sha256+=("37c39e4ef73869f207635cd50045b4de03e14f7412d7efc85c11483465c03999")

	# Test - two non-mutually exclusive modalities
	filter+=("$(jq -cnS --argjson modalities "${modalities}" '
		{
			modalities: [$modalities["ECoG"], $modalities["EEG"]]
		}
	')")
	expected_sha256+=("da66e088fe547a8d24b0bfa9a6b90099ed6ae5b9ab1f879383c67dfcc8ae28e8")

	# Test - one stimulation
	filter+=("$(jq -cnS --argjson stimulations "${stimulations}" '
		{
			stimulations: [$stimulations["TMS"]]
		}
	')")
	expected_sha256+=("c7459623007a09df16c179f96242c8cad993a4b06f07059b7983bd99af44e28c")

	# Test - two mutually exclusive stimulations
	filter+=("$(jq -cnS --argjson stimulations "${stimulations}" '
		{
			stimulations: [$stimulations["FES"], $stimulations["TMS"]]
		}
	')")
	expected_sha256+=("4a08f5d2f6db592a9e584bdc9fea69cff865c33209c1901f06af2a241fbc59e2")

	# Test - one task
	filter+=("$(jq -cnS --argjson tasks "${tasks}" '
		{
			tasks: [$tasks["Sleep"]]
		}
	')")
	expected_sha256+=("50d593b341f78ee980e0cb2fc286340900f478b09ac4d6fb88b9e114b5f4aaf6")

	# Test - two non-mutually exclusive tasks
	filter+=("$(jq -cnS --argjson tasks "${tasks}" '
		{
			tasks: [$tasks["Rest, eyes open"], $tasks["Rest, eyes closed"]]
		}
	')")
	expected_sha256+=("fc98c12634a79161efdb1a0def2ba6628599256a3d85d473c3085511c6873d79")

	# Test - one condition
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"]]
		}
	')")
	expected_sha256+=("089624ee3e5febea552997d9d2190309ed14d70d6666d2aa60dd793ea40e688e")

	# Test - two non-mutually exclusive conditions
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"], $conditions["Insomnia"]]
		}
	')")
	expected_sha256+=("089624ee3e5febea552997d9d2190309ed14d70d6666d2aa60dd793ea40e688e")

	# Test - two mutually exclusive condition
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"], $conditions["Stroke"]]
		}
	')")
	expected_sha256+=("4c7464fef2651b3238c0c8cd423c7dc0b5083f461de02f07e1bbaa9bc5a706ec")

	# Test - non-mutually exclusive facets
	filter+=("$(jq -cnS --argjson age_groups "${age_groups}" --argjson modalities "${modalities}" '
		{
			age_groups: [$age_groups["Child (0-17)"]],
			modalities: [$modalities["EMG"], $modalities["EEG"]]
		}
	')")
	expected_sha256+=("0f7a79425bbec11ee86332c9d57f186dc42b9de3daf1c560ee74f14df933e834")

	for ((i=0; i<${#filter[@]}; i++)); do
		actual=$(curl --fail --silent --show-error --get \
			--data-urlencode "filter=${filter[$i]}" \
			"${API_BASE_URL}/api/v1/datasets" | \
			jq -cS 'with_entries(.value |= map(del(.id,.updated_at)))') || exit 1
		actual_sha256=$(printf '%s' "${actual}" | sha256sum | cut -d ' ' -f 1)

		if [[ "${expected_sha256[$i]}" != "${actual_sha256}" ]]; then
			if (( verbose > 0 )); then
				printf "%s\n" "Datasets are missing, unexpected, or incorrectly ordered"
				printf 'shasum:   expect %s, got %s\n' "${expected_sha256[$i]}" "${actual_sha256}"
				printf 'maps:     %s\n' "$(echo "${maps}"|jq)"
				printf 'filter:   %s\n' "${filter[$i]}"
				printf 'response: %s\n' "$(echo "${actual}"|jq)"
			fi
			exit "${fail_code}"
		fi
	done
	exit 0
)

# shellcheck disable=SC2329
test_facets() (
	local expected_json='{"age_groups":[{"age_range":{"max":18,"min":0},"count":3,"name":"Child (0-17)"},{"age_range":{"max":65,"min":18},"count":7,"name":"Adult (18-64)"},{"age_range":{"min":65},"count":4,"name":"Senior (65+)"}],"conditions":[{"count":2,"name":"Epilepsy"},{"count":3,"name":"Healthy"},{"count":1,"name":"Insomnia"},{"count":2,"name":"Major depressive disorder"},{"count":1,"name":"Parkinson'"'"'s disease"},{"count":1,"name":"Spinal cord injury"},{"count":1,"name":"Stroke"}],"modalities":[{"count":1,"name":"ECoG"},{"count":6,"name":"EEG"},{"count":5,"name":"EMG"},{"count":1,"name":"MEG"},{"count":1,"name":"MRI"},{"count":1,"name":"sEEG"}],"stimulations":[{"count":1,"name":"FES"},{"count":1,"name":"TMS"}],"tasks":[{"count":1,"name":"Clinical monitoring"},{"count":1,"name":"Grasping"},{"count":1,"name":"Imagined movement"},{"count":1,"name":"Reading aloud"},{"count":2,"name":"Rest, eyes closed"},{"count":1,"name":"Rest, eyes open"},{"count":2,"name":"Sleep"}]}'
	local actual

	actual=$(curl --fail --silent --show-error \
		"${API_BASE_URL}/api/v1/datasets/facets" |
		jq -cS 'with_entries(.value |= map(del(.id,.updated_at)))') || exit 1

	if [[ "${expected_json}" != "${actual}" ]]; then
		if (( verbose > 0 )); then
			printf "%s\n" "Facets are missing, unexpected, or incorrectly ordered"
			printf 'response: %s\n' "${actual}"
			printf -- "------------\n"
			git diff --src-prefix=expected@ --dst-prefix=actual@ --no-index --word-diff=color \
				<(printf '%s\n' "${expected_json}") \
				<(printf '%s\n' "$actual")
		fi
		exit "${fail_code}"
	fi
	exit 0
)

# shellcheck disable=SC2329
test_facets_filter() (
	local -a expected_sha256
	local -a filter
	local actual
	local actual_sha256
	local facets
	local maps

	local age_groups
	local conditions
	local modalities
	local stimulations
	local tasks

	facets=$(curl --fail --silent --show-error "${API_BASE_URL}/api/v1/datasets/facets") || exit 1
	maps=$(jq -cS '
		with_entries(.value |= (map({key: .name, value: .id}) | from_entries))
	' <<< "$facets")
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
	expected_sha256=("fb0d06d60c5a3e4a17bd94f3194dc53010e41be069717e89d7e1db9e78c9c486")

	# Test - age group union
	filter+=("$(jq -cnS --argjson age_groups "${age_groups}" '
		{
			age_groups: [$age_groups["Child (0-17)"], $age_groups["Adult (18-64)"]]
		}
	')")
	expected_sha256+=("b90e675e6ae0fe6fa61e32eb43624cfbf8dbee97b32361f0f78121110ad50e19")

	# Test - two non-mutually exclusive modalities
	filter+=("$(jq -cnS --argjson modalities "${modalities}" '
		{
			modalities: [$modalities["EMG"], $modalities["EEG"]]
		}
	')")
	expected_sha256+=("cf623dd3ec5499552963259fa039d9992620a26aa13b364a2cfd8641eafdc249")

	# Test - two non-mutually exclusive modalities
	filter+=("$(jq -cnS --argjson modalities "${modalities}" '
		{
			modalities: [$modalities["ECoG"], $modalities["EEG"]]
		}
	')")
	expected_sha256+=("f6ee28aa2926afeb1aa204788007082f4cccbdf9ddf6b3266ad608826b1d63ac")

	# Test - one stimulation
	filter+=("$(jq -cnS --argjson stimulations "${stimulations}" '
		{
			stimulations: [$stimulations["TMS"]]
		}
	')")
	expected_sha256+=("0011d670baa0cb96b1fbbaec2b3bca6eac4597bab69acc714e873febf4a92312")

	# Test - two mutually exclusive stimulations
	filter+=("$(jq -cnS --argjson stimulations "${stimulations}" '
		{
			stimulations: [$stimulations["FES"], $stimulations["TMS"]]
		}
	')")
	expected_sha256+=("1d2d59323ee6c6cc313de7789f5463067b3a410fd7005303aca351b174c6a72c")

	# Test - one task
	filter+=("$(jq -cnS --argjson tasks "${tasks}" '
		{
			tasks: [$tasks["Sleep"]]
		}
	')")
	expected_sha256+=("5cf5696e2fe3b527e386f66c4779c13d7e0e58a40b0ab533beec7eee3d5ea23a")

	# Test - two non-mutually exclusive tasks
	filter+=("$(jq -cnS --argjson tasks "${tasks}" '
		{
			tasks: [$tasks["Rest, eyes open"], $tasks["Rest, eyes closed"]]
		}
	')")
	expected_sha256+=("fb78dc91d4f02b9b8bfbece3ba598f6fd2a3baab376f2eff06227ec5f2ab8dd9")

	# Test - one condition
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"]]
		}
	')")
	expected_sha256+=("ae138818301d4bf5355c8ad26829ee11fbc5615b868192d216ce8b00ffb95ac9")

	# Test - two non-mutually exclusive conditions
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"], $conditions["Insomnia"]]
		}
	')")
	expected_sha256+=("ae138818301d4bf5355c8ad26829ee11fbc5615b868192d216ce8b00ffb95ac9")

	# Test - two mutually exclusive condition
	filter+=("$(jq -cnS --argjson conditions "${conditions}" '
		{
			conditions: [$conditions["Healthy"], $conditions["Stroke"]]
		}
	')")
	expected_sha256+=("c0e8d3225a16fe22dcbb470cb52658a888e48470dc1b334e6eedfbc545e46047")

	# Test - non-mutually exclusive facets
	filter+=("$(jq -cnS --argjson age_groups "${age_groups}" --argjson modalities "${modalities}" '
		{
			age_groups: [$age_groups["Child (0-17)"]],
			modalities: [$modalities["EMG"], $modalities["EEG"]]
		}
	')")
	expected_sha256+=("8fe201160fbc7febe95a0e2ec144ea18fe4f15b1bc6267f4dba73d6e5cf46454")


	for ((i=0; i<${#filter[@]}; i++)); do
		actual=$(curl --fail --silent --show-error --get \
			--data-urlencode "filter=${filter[$i]}" \
			"${API_BASE_URL}/api/v1/datasets/facets" | \
			jq -cS 'with_entries(.value |= map(del(.id,.updated_at)))') || exit 1
		actual_sha256=$(printf '%s' "$actual" | sha256sum | cut -d ' ' -f 1)

		if [[ "${expected_sha256[$i]}" != "${actual_sha256}" ]]; then
			if (( verbose > 0 )); then
				printf "%s\n" "Facets are missing, unexpected, or incorrectly ordered"
				printf 'shasum:   expect %s, got %s\n' "${expected_sha256[$i]}" "${actual_sha256}"
				printf 'maps:     %s\n' "$(echo "${maps}"|jq)"
				printf 'filter:   %s\n' "${filter[$i]}"
				printf 'response: %s\n' "$(echo "${actual}"|jq)"
			fi
			exit "${fail_code}"
		fi
	done
	exit 0
)

run_test() {
	local name="$1"
	shift

	run+=1
	printf 'Test %-40s ' "$name"

	#if result=$("$@"); then
	if "$@"; then
		printf -- "OK\n"
	else
		(( verbose == 0 )) && echo "KO"
		return 1
	fi
}


main() {
	set -aeuo pipefail
	trap cleanup EXIT

	"${COMPOSE[@]}" up --build -d --wait --wait-timeout 90

	local -i run=0
	local -i failed=0
	local -i verbose=0
	local -i fail_code=1

	if [[ "${1:-x}" == "--verbose" ]]; then
		verbose=1
		shift
	fi

	if [[ "${1:-x}" == "--no-fail" ]]; then
		fail_code=0
		shift
	fi

	printf -- "-----------------------------------------------------\n"
	run_test "/health" test_health || failed+=1
	run_test "/ready"  test_ready || failed+=1
	run_test "/api/v1/datasets/facets" test_facets || failed+=1
	run_test "/api/v1/datasets/facets?filter" test_facets_filter || failed+=1
	run_test "/api/v1/datasets" test_datasets || failed+=1
	run_test "/api/v1/datasets?filter" test_datasets_filter || failed+=1
	run_test "/api/v1/datasets/{id}" test_datasets_id || failed+=1
	printf -- "-----------------------------------------------------\n"

	printf "Failed: %d/%d\n" "${failed}" "${run}"
	(( failed > 0 )) && exit 1
	exit 0
}

main "$@"
