package integration

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"os/exec"
	"path/filepath"
	"sort"
	"strings"
	"testing"
	"time"
)

var createSnapshots = flag.Bool("create", false, "create/update expected JSON snapshots")

const (
	defaultBaseURL      = "http://localhost:8080"
	expectedFile        = "expected.sha256"
	snapshotDirectory   = "snapshots"
	expectedDatabaseVer = float64(1)
	readinessAttempts   = 15
	readinessRetryDelay = time.Second
)

type apiClient struct {
	baseURL string
	http    *http.Client
}

func newAPIClient(t *testing.T) *apiClient {
	t.Helper()

	baseURL := os.Getenv("API_BASE_URL")
	if baseURL == "" {
		baseURL = defaultBaseURL
	}

	return &apiClient{
		baseURL: strings.TrimRight(baseURL, "/"),
		http: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

func (c *apiClient) get(t *testing.T, path string, query url.Values) ([]byte, error) {
	t.Helper()

	requestURL := c.baseURL + path
	if len(query) != 0 {
		requestURL += "?" + query.Encode()
	}

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	req, err := http.NewRequestWithContext(ctx, http.MethodGet, requestURL, nil)
	if err != nil {
		return nil, fmt.Errorf("create GET request %s: %w", requestURL, err)
	}

	resp, err := c.http.Do(req)
	if err != nil {
		return nil, fmt.Errorf("GET %s: %w", requestURL, err)
	}
	defer resp.Body.Close()

	body, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("read response from %s: %w", requestURL, err)
	}

	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("GET %s returned HTTP %d: %s",
			requestURL, resp.StatusCode, strings.TrimSpace(string(body)))
	}

	return body, nil
}

type snapshotStore struct {
	create   bool
	expected map[string]string
	actual   map[string]string
}

func newSnapshotStore(t *testing.T) *snapshotStore {
	t.Helper()

	store := &snapshotStore{
		create:   *createSnapshots,
		expected: make(map[string]string),
		actual:   make(map[string]string),
	}

	if store.create {
		return store
	}

	data, err := os.ReadFile(expectedFile)
	if err != nil {
		t.Fatalf("read %s: %v", expectedFile, err)
	}

	for lineNumber, line := range strings.Split(string(data), "\n") {
		fields := strings.Fields(line)
		if len(fields) == 0 {
			continue
		}
		if len(fields) != 2 {
			t.Fatalf("%s:%d: expected name and SHA-256 hash", expectedFile, lineNumber+1)
		}
		store.expected[fields[0]] = fields[1]
	}

	return store
}

func (s *snapshotStore) check(t *testing.T, name string, actual []byte) {
	t.Helper()

	sum := sha256.Sum256(actual)
	actualHash := hex.EncodeToString(sum[:])
	snapshotPath := filepath.Join(snapshotDirectory, name+".json")

	if s.create {
		if err := os.MkdirAll(snapshotDirectory, 0o755); err != nil {
			t.Fatalf("create snapshot directory: %v", err)
		}
		if err := os.WriteFile(snapshotPath, append(bytes.TrimRight(actual, "\n"), '\n'), 0o644); err != nil {
			t.Fatalf("write snapshot %s: %v", snapshotPath, err)
		}
		s.actual[name] = actualHash
		t.Logf("CREATE %-40s %s", name, actualHash)
		return
	}

	expectedHash, found := s.expected[name]
	if found && expectedHash == actualHash {
		t.Logf("PASS %-40s %s", name, actualHash)
		return
	}

	if !found {
		t.Errorf("DIFF %-40s %s (expect: MISSING)", name, actualHash)
	} else {
		t.Errorf("DIFF %-40s %s (expect: %s)", name, actualHash, expectedHash)
	}

	showDiff(t, snapshotPath, actual)
}

func (s *snapshotStore) writeIndex(t *testing.T) {
	t.Helper()

	if !s.create {
		return
	}

	names := make([]string, 0, len(s.actual))
	for name := range s.actual {
		names = append(names, name)
	}
	sort.Strings(names)

	var output strings.Builder
	for _, name := range names {
		fmt.Fprintf(&output, "%-40s %s\n", name, s.actual[name])
	}

	tmp, err := os.CreateTemp(".", expectedFile+".tmp-*")
	if err != nil {
		t.Fatalf("create temporary hash index: %v", err)
	}
	tmpName := tmp.Name()

	if _, err := tmp.WriteString(output.String()); err != nil {
		tmp.Close()
		os.Remove(tmpName)
		t.Fatalf("write temporary hash index: %v", err)
	}
	if err := tmp.Close(); err != nil {
		os.Remove(tmpName)
		t.Fatalf("close temporary hash index: %v", err)
	}
	if err := os.Rename(tmpName, expectedFile); err != nil {
		os.Remove(tmpName)
		t.Fatalf("replace %s: %v", expectedFile, err)
	}

	t.Logf("Generated %s", expectedFile)
}

func showDiff(t *testing.T, snapshotPath string, actual []byte) {
	t.Helper()

	if _, err := os.Stat(snapshotPath); err != nil {
		if errors.Is(err, os.ErrNotExist) {
			t.Logf("No snapshot found at %s", snapshotPath)
			return
		}
		t.Logf("Could not access snapshot %s: %v", snapshotPath, err)
		return
	}

	tmp, err := os.CreateTemp("", "test-api-actual-*.json")
	if err != nil {
		t.Logf("Could not create temporary file for diff: %v", err)
		return
	}
	tmpName := tmp.Name()
	defer os.Remove(tmpName)

	if _, err := tmp.Write(append(bytes.TrimRight(actual, "\n"), '\n')); err != nil {
		tmp.Close()
		t.Logf("Could not write temporary file for diff: %v", err)
		return
	}
	if err := tmp.Close(); err != nil {
		t.Logf("Could not close temporary file for diff: %v", err)
		return
	}

	cmd := exec.Command("git", "diff",
		"--no-index",
		"--color=always",
		"--word-diff=color",
		"--src-prefix=expected@",
		"--dst-prefix=actual@",
		snapshotPath,
		tmpName,
	)
	output, _ := cmd.CombinedOutput() // git diff returns 1 when differences exist
	if len(output) != 0 {
		t.Logf("\n%s", output)
	}
}

func decodeObject(data []byte) (map[string]json.RawMessage, error) {
	var object map[string]json.RawMessage
	if err := json.Unmarshal(data, &object); err != nil {
		return nil, fmt.Errorf("decode JSON object: %w", err)
	}
	if object == nil {
		return nil, errors.New("expected a JSON object")
	}
	return object, nil
}

// normalizeObject mirrors: jq -cS 'del(.id, .updated_at)'
func normalizeObject(data []byte) ([]byte, error) {
	var object map[string]any
	if err := json.Unmarshal(data, &object); err != nil {
		return nil, fmt.Errorf("decode JSON object: %w", err)
	}
	if object == nil {
		return nil, errors.New("expected a JSON object")
	}

	delete(object, "id")
	delete(object, "updated_at")

	return json.Marshal(object)
}

// normalizeCollection mirrors:
// jq -cS 'with_entries(.value |= map(del(.id, .updated_at)))'
func normalizeCollection(data []byte) ([]byte, error) {
	var object map[string]any
	if err := json.Unmarshal(data, &object); err != nil {
		return nil, fmt.Errorf("decode JSON object: %w", err)
	}
	if object == nil {
		return nil, errors.New("expected a JSON object")
	}

	for key, value := range object {
		items, ok := value.([]any)
		if !ok {
			return nil, fmt.Errorf("collection field %q must be an array", key)
		}

		for _, item := range items {
			entry, ok := item.(map[string]any)
			if !ok {
				return nil, fmt.Errorf("collection field %q must contain objects", key)
			}
			delete(entry, "id")
			delete(entry, "updated_at")
		}
	}

	return json.Marshal(object)
}

type facet struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

// normalizeMaps mirrors:
// jq -cS 'with_entries(.value |= (map({key: .name, value: .id}) | from_entries))'
func normalizeMaps(data []byte) (map[string]map[string]string, error) {
	object, err := decodeObject(data)
	if err != nil {
		return nil, err
	}

	result := make(map[string]map[string]string, len(object))
	for key, raw := range object {
		var items []facet
		if err := json.Unmarshal(raw, &items); err != nil {
			return nil, fmt.Errorf("decode facet %q: %w", key, err)
		}

		index := make(map[string]string, len(items))
		for _, item := range items {
			index[item.Name] = item.ID
		}
		result[key] = index
	}

	return result, nil
}

func requiredFacetID(t *testing.T, indexes map[string]map[string]string, facetName, itemName string) string {
	t.Helper()

	index, ok := indexes[facetName]
	if !ok {
		t.Fatalf("facet %q is missing from the API response", facetName)
	}
	id, ok := index[itemName]
	if !ok {
		t.Fatalf("item %q is missing from facet %q", itemName, facetName)
	}
	return id
}

type filterCase struct {
	name   string
	filter map[string][]string
}

func buildFilterCases(t *testing.T, indexes map[string]map[string]string) []filterCase {
	t.Helper()

	id := func(facetName, itemName string) string {
		return requiredFacetID(t, indexes, facetName, itemName)
	}

	return []filterCase{
		{
			name: "one-age-group",
			filter: map[string][]string{
				"age_groups": {id("age_groups", "Child (0-17)")},
			},
		},
		{
			name: "age-group-union",
			filter: map[string][]string{
				"age_groups": {
					id("age_groups", "Child (0-17)"),
					id("age_groups", "Adult (18-64)"),
				},
			},
		},
		{
			name: "two-non-mutually-exclusive-modalities",
			filter: map[string][]string{
				"modalities": {
					id("modalities", "EMG"),
					id("modalities", "EEG"),
				},
			},
		},
		{
			name: "two-mutually-exclusive-modalities",
			filter: map[string][]string{
				"modalities": {
					id("modalities", "ECoG"),
					id("modalities", "EEG"),
				},
			},
		},
		{
			name: "one-stimulation",
			filter: map[string][]string{
				"stimulations": {id("stimulations", "TMS")},
			},
		},
		{
			name: "two-mutually-exclusive-stimulations",
			filter: map[string][]string{
				"stimulations": {
					id("stimulations", "FES"),
					id("stimulations", "TMS"),
				},
			},
		},
		{
			name: "one-task",
			filter: map[string][]string{
				"tasks": {id("tasks", "Sleep")},
			},
		},
		{
			name: "two-non-mutually-exclusive-tasks",
			filter: map[string][]string{
				"tasks": {
					id("tasks", "Rest, eyes open"),
					id("tasks", "Rest, eyes closed"),
				},
			},
		},
		{
			name: "one-condition",
			filter: map[string][]string{
				"conditions": {id("conditions", "Healthy")},
			},
		},
		{
			name: "two-non-mutually-exclusive-conditions",
			filter: map[string][]string{
				"conditions": {
					id("conditions", "Healthy"),
					id("conditions", "Insomnia"),
				},
			},
		},
		{
			name: "two-mutually-exclusive-conditions",
			filter: map[string][]string{
				"conditions": {
					id("conditions", "Healthy"),
					id("conditions", "Stroke"),
				},
			},
		},
		{
			name: "non-mutually-exclusive-facets",
			filter: map[string][]string{
				"age_groups": {id("age_groups", "Child (0-17)")},
				"modalities": {
					id("modalities", "EMG"),
					id("modalities", "EEG"),
				},
			},
		},
	}
}

func encodeFilter(filter map[string][]string) (string, error) {
	data, err := json.Marshal(filter)
	if err != nil {
		return "", fmt.Errorf("encode filter: %w", err)
	}
	return string(data), nil
}

func TestIntegration(t *testing.T) {
	client := newAPIClient(t)
	snapshots := newSnapshotStore(t)

	t.Run("health", func(t *testing.T) {
		_, err := client.get(t, "/health", nil)
		if err != nil {
			t.Fatal(err)
		}
		t.Log("PASS health")
	})

	t.Run("ready", func(t *testing.T) {
		var lastErr error

		for attempt := 0; attempt < readinessAttempts; attempt++ {
			body, err := client.get(t, "/ready", nil)
			if err == nil {
				var response struct {
					DatabaseVersion float64 `json:"databaseVersion"`
				}
				if decodeErr := json.Unmarshal(body, &response); decodeErr == nil &&
					response.DatabaseVersion == expectedDatabaseVer {
					t.Log("PASS ready")
					return
				} else if decodeErr != nil {
					lastErr = decodeErr
				} else {
					lastErr = fmt.Errorf("databaseVersion is %v, expected %v",
						response.DatabaseVersion, expectedDatabaseVer)
				}
			} else {
				lastErr = err
			}

			if attempt+1 < readinessAttempts {
				time.Sleep(readinessRetryDelay)
			}
		}

		t.Fatalf("server did not become ready after %d attempts: %v",
			readinessAttempts, lastErr)
	})

	// Fetch facets once; their names are used to discover IDs for the filter tests.
	facetsBody, err := client.get(t, "/api/v1/datasets/facets", nil)
	if err != nil {
		t.Fatalf("fetch facets: %v", err)
	}
	facetIndexes, err := normalizeMaps(facetsBody)
	if err != nil {
		t.Fatalf("index facets: %v", err)
	}

	t.Run("get-all-facets", func(t *testing.T) {
		actual, err := normalizeCollection(facetsBody)
		if err != nil {
			t.Fatal(err)
		}
		snapshots.check(t, "get-all-facets", actual)
	})

	t.Run("facets-filter", func(t *testing.T) {
		runFilterSnapshots(t, client, snapshots, "facets-filter",
			"/api/v1/datasets/facets", buildFilterCases(t, facetIndexes))
	})

	t.Run("get-all-datasets", func(t *testing.T) {
		body, err := client.get(t, "/api/v1/datasets", nil)
		if err != nil {
			t.Fatal(err)
		}
		actual, err := normalizeCollection(body)
		if err != nil {
			t.Fatal(err)
		}
		snapshots.check(t, "get-all-datasets", actual)
	})

	t.Run("datasets-filter", func(t *testing.T) {
		runFilterSnapshots(t, client, snapshots, "datasets-filter",
			"/api/v1/datasets", buildFilterCases(t, facetIndexes))
	})

	t.Run("datasets-by-id", func(t *testing.T) {
		testDatasetsByID(t, client, snapshots)
	})

	if t.Failed() {
		t.Fatal("integration tests failed; expected hash index was not updated")
	}
	snapshots.writeIndex(t)
}

func runFilterSnapshots(
	t *testing.T,
	client *apiClient,
	snapshots *snapshotStore,
	prefix string,
	endpoint string,
	cases []filterCase,
) {
	t.Helper()

	for i, testCase := range cases {
		t.Run(fmt.Sprintf("%s-%02d-%s", prefix, i, testCase.name), func(t *testing.T) {
			filterJSON, err := encodeFilter(testCase.filter)
			if err != nil {
				t.Fatal(err)
			}

			query := url.Values{}
			query.Set("filter", filterJSON)

			body, err := client.get(t, endpoint, query)
			if err != nil {
				t.Fatal(err)
			}

			actual, err := normalizeCollection(body)
			if err != nil {
				t.Fatal(err)
			}

			snapshotName := fmt.Sprintf("%s-%02d", prefix, i)
			snapshots.check(t, snapshotName, actual)
		})
	}
}

func testDatasetsByID(t *testing.T, client *apiClient, snapshots *snapshotStore) {
	t.Helper()

	body, err := client.get(t, "/api/v1/datasets", nil)
	if err != nil {
		t.Fatal(err)
	}

	var response struct {
		Results []struct {
			Slug string `json:"slug"`
			ID   string `json:"id"`
		} `json:"results"`
	}
	if err := json.Unmarshal(body, &response); err != nil {
		t.Fatalf("decode datasets list: %v", err)
	}

	if len(response.Results) == 0 {
		t.Fatal("datasets response contains no results")
	}

	for _, dataset := range response.Results {
		dataset := dataset
		t.Run(dataset.Slug, func(t *testing.T) {
			if dataset.Slug == "" || dataset.ID == "" {
				t.Fatalf("dataset has empty slug or ID: %+v", dataset)
			}

			detail, err := client.get(t,
				"/api/v1/datasets/"+url.PathEscape(dataset.ID), nil)
			if err != nil {
				t.Fatal(err)
			}

			actual, err := normalizeObject(detail)
			if err != nil {
				t.Fatal(err)
			}

			snapshots.check(t, dataset.Slug, actual)
		})
	}
}
