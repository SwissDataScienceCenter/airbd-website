package main

import (
	"catalog/internal/api"
	"catalog/internal/seed"
	"catalog/internal/testdb"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"

	"github.com/stretchr/testify/require"
)

// End-to-end tests: the real HTTP server and handlers against PostgreSQL in a
// throwaway container (see internal/testdb).

// YAML must be indented with spaces, not tabs.
const testCatalog = `
records:
  - slug: e2e-a
    Name: Dataset A
    Description: First
    Modalities: [EEG, EMG]
    Tasks: [Rest]
    Conditions: [Epilepsy]
    Custodians: [Org A]
    Participants: 12
    AgeRange: {Min: 20, Max: 40}

  - slug: e2e-b
    Name: Dataset B
    Modalities: [EEG]
    Stimulation: [Visual]
    AgeRange: {Min: 5, Max: 10}
`

// startServer starts PostgreSQL, initializes (migrates and seeds) the API
// exactly as main does, and returns the base URL of an in-process server.
func startServer(t *testing.T) string {
	t.Helper()
	ctx := context.Background()

	dbURL := testdb.Start(t)

	catalog, err := seed.Parse(strings.NewReader(testCatalog))
	require.NoError(t, err)

	h := api.NewDatasetsHandler()
	srv := httptest.NewServer(newServer(h))
	t.Cleanup(srv.Close)

	// Before initialization the server is alive but not ready.
	requireStatus(t, srv.URL+"/ready", http.StatusServiceUnavailable)

	require.NoError(t, h.Initialize(ctx, dbURL, catalog))
	dbh, err := h.GetDatabaseHandle()
	require.NoError(t, err)
	t.Cleanup(dbh.Close)

	return srv.URL
}

func requireStatus(t *testing.T, u string, status int) {
	t.Helper()
	resp, err := http.Get(u)
	require.NoError(t, err)
	require.NoError(t, resp.Body.Close())
	require.Equal(t, status, resp.StatusCode, u)
}

func getJSON(t *testing.T, u string, out any) {
	t.Helper()
	resp, err := http.Get(u)
	require.NoError(t, err)
	defer func() { require.NoError(t, resp.Body.Close()) }()
	require.Equal(t, http.StatusOK, resp.StatusCode, u)
	require.NoError(t, json.NewDecoder(resp.Body).Decode(out))
}

func withFilter(u string, filter map[string][]string) string {
	b, _ := json.Marshal(filter)
	return u + "?filter=" + url.QueryEscape(string(b))
}

func facetID(t *testing.T, items []api.FacetItem, name string) string {
	t.Helper()
	for _, it := range items {
		if it.Name == name {
			return it.Id
		}
	}
	require.FailNow(t, "facet not found", name)
	return ""
}

func TestAPI(t *testing.T) {
	base := startServer(t)
	v1 := base + "/api/v1"

	t.Run("health and ready", func(t *testing.T) {
		requireStatus(t, base+"/health", http.StatusOK)

		var ready map[string]int64
		getJSON(t, base+"/ready", &ready)
		require.Equal(t, int64(1), ready["databaseVersion"])
	})

	t.Run("list datasets", func(t *testing.T) {
		var res struct{ Results []api.DatasetSummary }
		getJSON(t, v1+"/datasets", &res)

		slugs := []string{}
		for _, d := range res.Results {
			slugs = append(slugs, d.Slug)
		}
		require.ElementsMatch(t, []string{"e2e-a", "e2e-b"}, slugs)
	})

	t.Run("get dataset", func(t *testing.T) {
		var list struct{ Results []api.DatasetSummary }
		getJSON(t, v1+"/datasets", &list)

		var id string
		for _, d := range list.Results {
			if d.Slug == "e2e-a" {
				id = d.Id
			}
		}
		require.NotEmpty(t, id)

		var d api.DatasetRecord
		getJSON(t, v1+"/datasets/"+id, &d)
		require.Equal(t, "Dataset A", d.Title)
		require.Equal(t, "First", *d.Description)
		require.Equal(t, int32(12), *d.Participants)
		require.ElementsMatch(t, []string{"EEG", "EMG"}, d.Modalities)
		require.Equal(t, []string{"Org A"}, d.Organizations)
	})

	t.Run("get missing dataset", func(t *testing.T) {
		requireStatus(t, v1+"/datasets/00000000-0000-0000-0000-000000000000", http.StatusNotFound)
	})

	t.Run("get dataset with invalid id", func(t *testing.T) {
		requireStatus(t, v1+"/datasets/not-a-uuid", http.StatusBadRequest)
	})

	t.Run("facets and filtering", func(t *testing.T) {
		var facets api.FacetsResponse
		getJSON(t, v1+"/datasets/facets", &facets)

		eeg := facetID(t, facets.Modalities, "EEG")
		emg := facetID(t, facets.Modalities, "EMG")
		visual := facetID(t, facets.Stimulations, "Visual")

		var res struct{ Results []api.DatasetSummary }
		getJSON(t, withFilter(v1+"/datasets", map[string][]string{"modalities": {eeg}}), &res)
		require.Len(t, res.Results, 2)

		getJSON(t, withFilter(v1+"/datasets", map[string][]string{"modalities": {emg}}), &res)
		require.Len(t, res.Results, 1)
		require.Equal(t, "e2e-a", res.Results[0].Slug)

		getJSON(t, withFilter(v1+"/datasets", map[string][]string{"modalities": {emg}, "stimulations": {visual}}), &res)
		require.Empty(t, res.Results)

		// Counts are computed over datasets matching the filter.
		var filtered api.FacetsResponse
		getJSON(t, withFilter(v1+"/datasets/facets", map[string][]string{"stimulations": {visual}}), &filtered)
		for _, m := range filtered.Modalities {
			want := map[string]int64{"EEG": 1, "EMG": 0}[m.Name]
			require.Equal(t, want, *m.Count, m.Name)
		}
	})
}
