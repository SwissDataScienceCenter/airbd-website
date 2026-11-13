package api

import (
	"catalog/internal/oapi"
	"context"
	"errors"
	"fmt"
	"net/http"
	"time"
	"uuid"

	"catalog/internal/db"
	"catalog/internal/db/sqlc"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/labstack/echo/v4"
)

type DatasetsHandler struct {
	Pool    *db.Pool
	Queries *sqlc.Queries
}

type Facet struct {
	ID    string `json:"id"`
	Name  string `json:"name"`
	Count int64  `json:"count"`
}

type FacetsResponse struct {
	Modalities    []Facet `json:"modalities"`
	Conditions    []Facet `json:"conditions"`
	Tasks         []Facet `json:"tasks"`
	Stimulations  []Facet `json:"stimulations"`
	Organizations []Facet `json:"organizations"`
	AgeGroups     []Facet `json:"age_groups"`
}

type AgeRange struct {
	Min *int32 `json:"min"`
	Max *int32 `json:"max"`
}

type DatasetDetail struct {
	ID            string    `json:"id"`
	Slug          string    `json:"slug"`
	Title         string    `json:"title"`
	Description   *string   `json:"description,omitempty"`
	Participants  *int32    `json:"participants"`
	Organizations []string  `json:"organizations"`
	Modalities    []string  `json:"modalities"`
	Conditions    []string  `json:"conditions"`
	Tasks         []string  `json:"tasks"`
	Stimulations  []string  `json:"stimulations"`
	AgeRange      AgeRange  `json:"age_range"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type DatasetSummary struct {
	ID            string    `json:"id"`
	Slug          string    `json:"slug"`
	Title         string    `json:"title"`
	Participants  *int32    `json:"participants"`
	AgeRange      AgeRange  `json:"age_range"`
	Modalities    []string  `json:"modalities"`
	Conditions    []string  `json:"conditions"`
	Tasks         []string  `json:"tasks"`
	Stimulations  []string  `json:"stimulations"`
	Organizations []string  `json:"organizations"`
	UpdatedAt     time.Time `json:"updated_at"`
}

var ageGroups = []Facet{
	{ID: "child", Name: "Child (0-17)", Count: 0},
	{ID: "adult", Name: "Adult (18-64)", Count: 0},
	{ID: "senior", Name: "Senior (65+)", Count: 0},
}

func nullableString(v pgtype.Text) *string {
	if !v.Valid {
		return nil
	}
	return &v.String
}

func nullableInt32(v pgtype.Int4) *int32 {
	if !v.Valid {
		return nil
	}
	return &v.Int32
}

func _toPGUUIDs(ids *[]oapi.UUID, strict bool) ([]pgtype.UUID, error) {
	result := make([]pgtype.UUID, 0)

	if ids == nil {
		return result, nil
	}

	for _, id := range *ids {
		var pgID pgtype.UUID

		if err := pgID.Scan(id.String()); err != nil {
			if strict {
				return nil, fmt.Errorf("invalid UUID %q: %w", id, err)
			} else {
				continue
			}
		}

		result = append(result, pgID)
	}

	return result, nil
}

func toValidPGUUIDs(ids *[]oapi.UUID) []pgtype.UUID {
	result, _ := _toPGUUIDs(ids, false)
	return result
}

func NewDatasetsHandler(ctx context.Context) (*DatasetsHandler, error) {
	handler := &DatasetsHandler{}
	handler.Pool = &db.Pool{}
	if err := handler.Pool.Open(ctx, 30*time.Second); err != nil {
		return nil, fmt.Errorf("initializing datasets handler: %w", err)
	}

	if err := handler.Pool.Up(ctx); err != nil {
		return nil, fmt.Errorf("migrating database: %w", err)
	}

	handler.Queries = sqlc.New(handler.Pool.PgxPool)

	return handler, nil
}

func (h *DatasetsHandler) Close() {
	if h.Pool != nil {
		h.Pool.Close()
	}
}

func (h *DatasetsHandler) GetDatasets(
	ctx echo.Context,
	params oapi.GetDatasetsParams,
) error {

	filter := sqlc.FilterDatasetsParams{}

	if params.Facets != nil {
		filter.Conditions = toValidPGUUIDs(params.Facets.Conditions)
		filter.Modalities = toValidPGUUIDs(params.Facets.Modalities)
		filter.Stimulations = toValidPGUUIDs(params.Facets.Stimulations)
		filter.Tasks = toValidPGUUIDs(params.Facets.Tasks)
	}

	dbCtx := ctx.Request().Context()

	datasets, err := h.Queries.FilterDatasets(dbCtx, filter)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return ctx.JSON(http.StatusNotFound, map[string]string{
				"error": "Dataset not found",
			})
		}

		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve dataset",
		})
	}

	dataset_ids := make([]pgtype.UUID, 0)
	for _, d := range datasets {
		dataset_ids = append(dataset_ids, d.ID)
	}

	modalities, err := h.Queries.GetDatasetsModalities(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve modalities",
		})
	}

	stimulations, err := h.Queries.GetDatasetsStimulations(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve stimulations",
		})
	}

	conditions, err := h.Queries.GetDatasetsConditions(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve conditions",
		})
	}

	tasks, err := h.Queries.GetDatasetsTasks(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve tasks",
		})
	}

	organizations, err := h.Queries.GetDatasetsOrganizations(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve organizations",
		})
	}

	results := make([]DatasetSummary, 0, len(datasets))
	datasetIndex := make(map[pgtype.UUID]int, len(datasets))

	for _, dataset := range datasets {
		// map dataset pgtype.UUID to positional index
		datasetIndex[dataset.ID] = len(results)

		id := dataset.ID.String()

		results = append(results, DatasetSummary{
			ID:            id,
			Slug:          dataset.Slug,
			Title:         dataset.Title,
			Participants:  nullableInt32(dataset.Participants),
			Organizations: []string{},
			Modalities:    []string{},
			Stimulations:  []string{},
			Conditions:    []string{},
			Tasks:         []string{},
			AgeRange: AgeRange{
				Min: nullableInt32(dataset.AgeRange.Lower),
				Max: nullableInt32(dataset.AgeRange.Upper),
			},
			UpdatedAt: dataset.UpdatedAt.Time,
		})
	}

	for _, c := range conditions {
		if i, ok := datasetIndex[c.DatasetID]; ok {
			results[i].Conditions = append(
				results[i].Conditions,
				c.Name,
			)
		}
	}

	for _, m := range modalities {
		if i, ok := datasetIndex[m.DatasetID]; ok {
			results[i].Modalities = append(
				results[i].Modalities,
				m.Name,
			)
		}
	}

	for _, o := range organizations {
		if i, ok := datasetIndex[o.DatasetID]; ok {
			results[i].Organizations = append(
				results[i].Organizations,
				o.Name,
			)
		}
	}

	for _, s := range stimulations {
		if i, ok := datasetIndex[s.DatasetID]; ok {
			results[i].Stimulations = append(
				results[i].Stimulations,
				s.Name,
			)
		}
	}

	for _, t := range tasks {
		if i, ok := datasetIndex[t.DatasetID]; ok {
			results[i].Tasks = append(
				results[i].Tasks,
				t.Name,
			)
		}
	}

	return ctx.JSON(http.StatusOK, map[string]interface{}{
		"results": results,
	})
}

func (h *DatasetsHandler) GetDataset(ctx echo.Context, datasetId oapi.DatasetId) error {
	dbCtx := ctx.Request().Context()

	// Parse dataset UUID
	id, err := uuid.Parse(ctx.Param("dataset_id"))
	if err != nil {
		return ctx.JSON(http.StatusBadRequest, map[string]string{
			"error": "Invalid dataset ID",
		})
	}

	// Convert to pgtype.UUID
	var datasetID pgtype.UUID
	if err := datasetID.Scan(id.String()); err != nil {
		return ctx.JSON(http.StatusBadRequest, map[string]string{
			"error": "Invalid dataset ID",
		})
	}

	// Fetch dataset
	dataset, err := h.Queries.GetDataset(dbCtx, datasetID)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return ctx.JSON(http.StatusNotFound, map[string]string{
				"error": "Dataset not found",
			})
		}

		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve dataset",
		})
	}

	// Fetch associations
	modalities, err := h.Queries.GetDatasetModalities(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve modalities",
		})
	}

	conditions, err := h.Queries.GetDatasetConditions(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve conditions",
		})
	}

	tasks, err := h.Queries.GetDatasetTasks(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve tasks",
		})
	}

	stimulations, err := h.Queries.GetDatasetStimulations(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve stimulations",
		})
	}

	organizations, err := h.Queries.GetDatasetOrganizations(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve organizations",
		})
	}

	// Assemble response
	response := DatasetDetail{
		ID:            dataset.ID.String(),
		Slug:          dataset.Slug,
		Title:         dataset.Title,
		Description:   nullableString(dataset.Description),
		Participants:  nullableInt32(dataset.Participants),
		Modalities:    make([]string, 0, len(modalities)),
		Conditions:    make([]string, 0, len(conditions)),
		Tasks:         make([]string, 0, len(tasks)),
		Stimulations:  make([]string, 0, len(stimulations)),
		Organizations: make([]string, 0, len(organizations)),
		AgeRange: AgeRange{
			Min: nullableInt32(dataset.AgeRange.Lower),
			Max: nullableInt32(dataset.AgeRange.Upper),
		},
		UpdatedAt: dataset.UpdatedAt.Time,
	}

	for _, m := range modalities {
		response.Modalities = append(response.Modalities, m.Name)
	}

	for _, c := range conditions {
		response.Conditions = append(response.Conditions, c.Name)
	}

	for _, t := range tasks {
		response.Tasks = append(response.Tasks, t.Name)
	}

	for _, s := range stimulations {
		response.Stimulations = append(response.Stimulations, s.Name)
	}

	for _, o := range organizations {
		response.Organizations = append(response.Organizations, o.Name)
	}

	return ctx.JSON(http.StatusOK, response)
}

func (h *DatasetsHandler) GetDatasetFacets(ctx echo.Context) error {
	dbCtx := ctx.Request().Context()

	modalities, err := h.Queries.CountModalityDatasets(dbCtx)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve modalities",
		})
	}

	conditions, err := h.Queries.CountConditionDatasets(dbCtx)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve conditions",
		})
	}

	tasks, err := h.Queries.CountTaskDatasets(dbCtx)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve tasks",
		})
	}

	stimulations, err := h.Queries.CountStimulationDatasets(dbCtx)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve stimulations",
		})
	}

	organizations, err := h.Queries.CountOrganizationDatasets(dbCtx)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve organizations",
		})
	}

	response := FacetsResponse{
		Modalities:    make([]Facet, 0, len(modalities)),
		Conditions:    make([]Facet, 0, len(conditions)),
		Tasks:         make([]Facet, 0, len(tasks)),
		Stimulations:  make([]Facet, 0, len(stimulations)),
		Organizations: make([]Facet, 0, len(organizations)),
		AgeGroups:     ageGroups,
	}

	for _, m := range modalities {
		response.Modalities = append(response.Modalities, Facet{
			ID:    m.ID.String(),
			Name:  m.Name,
			Count: m.DatasetCount,
		})
	}

	for _, c := range conditions {
		response.Conditions = append(response.Conditions, Facet{
			ID:    c.ID.String(),
			Name:  c.Name,
			Count: c.DatasetCount,
		})
	}

	for _, t := range tasks {
		response.Tasks = append(response.Tasks, Facet{
			ID:    t.ID.String(),
			Name:  t.Name,
			Count: t.DatasetCount,
		})
	}

	for _, s := range stimulations {
		response.Stimulations = append(response.Stimulations, Facet{
			ID:    s.ID.String(),
			Name:  s.Name,
			Count: s.DatasetCount,
		})
	}

	for _, o := range organizations {
		response.Organizations = append(response.Organizations, Facet{
			ID:    o.ID.String(),
			Name:  o.Name,
			Count: o.DatasetCount,
		})
	}

	return ctx.JSON(http.StatusOK, response)
}
