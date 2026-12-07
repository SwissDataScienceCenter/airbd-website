package api

import (
	"catalog/internal/db"
	"catalog/internal/oapi"
	"context"
	"errors"
	"fmt"
	"net/http"
	"sync/atomic"
	"time"
	"uuid"

	"catalog/internal/db/sqlc"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/labstack/echo/v4"
)

type DatasetsHandler struct {
	database atomic.Pointer[db.Database]
}

type FacetItem struct {
	Id    string `json:"id"`
	Name  string `json:"name"`
	Count *int64 `json:"count,omitempty"`
}

type IntRange struct {
	Min *int32 `json:"min"`
	Max *int32 `json:"max,omitempty"`
}

type FacetAgeGroup struct {
	Id       string   `json:"id"`
	Name     string   `json:"name"`
	Count    *int64   `json:"count,omitempty"`
	AgeRange IntRange `json:"age_range"`
}

type FacetsResponse struct {
	AgeGroups    []FacetAgeGroup `json:"age_groups"`
	Conditions   []FacetItem     `json:"conditions"`
	Modalities   []FacetItem     `json:"modalities"`
	Stimulations []FacetItem     `json:"stimulations"`
	Tasks        []FacetItem     `json:"tasks"`
}

type DatasetSummary struct {
	Id            string    `json:"id"`
	Slug          string    `json:"slug"`
	Title         string    `json:"title"`
	Participants  *int32    `json:"participants"`
	AgeRange      IntRange  `json:"age_range"`
	Modalities    []string  `json:"modalities"`
	Conditions    []string  `json:"conditions"`
	Tasks         []string  `json:"tasks"`
	Stimulations  []string  `json:"stimulations"`
	Organizations []string  `json:"organizations"`
	UpdatedAt     time.Time `json:"updated_at"`
}

type DatasetRecord struct {
	Id            string    `json:"id"`
	Slug          string    `json:"slug"`
	Title         string    `json:"title"`
	Description   *string   `json:"description,omitempty"`
	Participants  *int32    `json:"participants"`
	AgeRange      IntRange  `json:"age_range"`
	Organizations []string  `json:"organizations"`
	Modalities    []string  `json:"modalities"`
	Conditions    []string  `json:"conditions"`
	Tasks         []string  `json:"tasks"`
	Stimulations  []string  `json:"stimulations"`
	UpdatedAt     time.Time `json:"updated_at"`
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

func toValidPgUUIDs(ids *[]oapi.UUID) []pgtype.UUID {
	result := make([]pgtype.UUID, 0)

	if ids == nil {
		return result
	}

	for _, id := range *ids {
		var pgID pgtype.UUID

		if err := pgID.Scan(id.String()); err == nil {
			result = append(result, pgID)
		}
	}

	return result
}

func NewDatasetsHandler() *DatasetsHandler {
	handler := &DatasetsHandler{}

	return handler
}

func (h *DatasetsHandler) Initialize(ctx context.Context) error {
	// Initialize database.
	database_, err := db.NewDatabase(ctx, 30*time.Second)

	if err != nil {
		return fmt.Errorf("initializing database: %w", err)
	}

	// Apply migrations.
	if err := database_.Migrate(ctx); err != nil {
		database_.Close()
		return fmt.Errorf("migrating database: %w", err)
	}

	h.database.Store(database_)
	return nil
}

func (h *DatasetsHandler) GetDatabaseHandle() (*db.Database, error) {
	db := h.database.Load()
	if db == nil {
		return nil, fmt.Errorf("service is not ready")
	}

	return db, nil
}

func (h *DatasetsHandler) GetDatasets(
	ctx echo.Context,
	params oapi.GetDatasetsParams,
) error {

	filter := sqlc.FilterDatasetsParams{}

	dbh, err := h.GetDatabaseHandle()
	if err != nil {
		return ctx.JSON(http.StatusServiceUnavailable, map[string]string{
			"error": "Service is not ready",
		})
	}

	if params.Filter != nil {
		filter.AgeRanges = toValidPgUUIDs(params.Filter.AgeGroups)
		filter.Conditions = toValidPgUUIDs(params.Filter.Conditions)
		filter.Modalities = toValidPgUUIDs(params.Filter.Modalities)
		filter.Stimulations = toValidPgUUIDs(params.Filter.Stimulations)
		filter.Tasks = toValidPgUUIDs(params.Filter.Tasks)
	}

	dbCtx := ctx.Request().Context()

	datasets, err := dbh.Queries.FilterDatasets(dbCtx, filter)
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

	conditions, err := dbh.Queries.GetDatasetsConditions(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve conditions",
		})
	}

	modalities, err := dbh.Queries.GetDatasetsModalities(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve modalities",
		})
	}

	organizations, err := dbh.Queries.GetDatasetsOrganizations(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve organizations",
		})
	}

	stimulations, err := dbh.Queries.GetDatasetsStimulations(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve stimulations",
		})
	}

	tasks, err := dbh.Queries.GetDatasetsTasks(dbCtx, dataset_ids)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve tasks",
		})
	}

	results := make([]DatasetSummary, 0, len(datasets))
	datasetIndex := make(map[pgtype.UUID]int, len(datasets))

	for _, dataset := range datasets {
		// map dataset pgtype.UUID to positional index
		datasetIndex[dataset.ID] = len(results)

		id := dataset.ID.String()

		results = append(results, DatasetSummary{
			Id:            id,
			Slug:          dataset.Slug,
			Title:         dataset.Title,
			Participants:  nullableInt32(dataset.Participants),
			Organizations: []string{},
			Modalities:    []string{},
			Stimulations:  []string{},
			Conditions:    []string{},
			Tasks:         []string{},
			AgeRange: IntRange{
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

	dbh, err := h.GetDatabaseHandle()
	if err != nil {
		return ctx.JSON(http.StatusServiceUnavailable, map[string]string{
			"error": "Service is not ready",
		})
	}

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
	dataset, err := dbh.Queries.GetDataset(dbCtx, datasetID)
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
	conditions, err := dbh.Queries.GetDatasetConditions(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve conditions",
		})
	}

	modalities, err := dbh.Queries.GetDatasetModalities(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve modalities",
		})
	}

	organizations, err := dbh.Queries.GetDatasetOrganizations(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve organizations",
		})
	}

	stimulations, err := dbh.Queries.GetDatasetStimulations(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve stimulations",
		})
	}

	tasks, err := dbh.Queries.GetDatasetTasks(dbCtx, datasetID)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve tasks",
		})
	}

	// Assemble response
	response := DatasetRecord{
		Id:            dataset.ID.String(),
		Slug:          dataset.Slug,
		Title:         dataset.Title,
		Description:   nullableString(dataset.Description),
		Participants:  nullableInt32(dataset.Participants),
		Modalities:    make([]string, 0, len(modalities)),
		Conditions:    make([]string, 0, len(conditions)),
		Tasks:         make([]string, 0, len(tasks)),
		Stimulations:  make([]string, 0, len(stimulations)),
		Organizations: make([]string, 0, len(organizations)),
		AgeRange: IntRange{
			Min: nullableInt32(dataset.AgeRange.Lower),
			Max: nullableInt32(dataset.AgeRange.Upper),
		},
		UpdatedAt: dataset.UpdatedAt.Time,
	}

	for _, c := range conditions {
		response.Conditions = append(response.Conditions, c.Name)
	}

	for _, m := range modalities {
		response.Modalities = append(response.Modalities, m.Name)
	}

	for _, o := range organizations {
		response.Organizations = append(response.Organizations, o.Name)
	}

	for _, s := range stimulations {
		response.Stimulations = append(response.Stimulations, s.Name)
	}

	for _, t := range tasks {
		response.Tasks = append(response.Tasks, t.Name)
	}

	return ctx.JSON(http.StatusOK, response)
}

func (h *DatasetsHandler) GetDatasetFacets(
	ctx echo.Context,
	params oapi.GetDatasetFacetsParams,
) error {
	dbh, err := h.GetDatabaseHandle()
	if err != nil {
		return ctx.JSON(http.StatusServiceUnavailable, map[string]string{
			"error": "Service is not ready",
		})
	}

	filter := sqlc.FilterDatasetsParams{}

	if params.Filter != nil {
		filter.Conditions = toValidPgUUIDs(params.Filter.Conditions)
		filter.Modalities = toValidPgUUIDs(params.Filter.Modalities)
		filter.Stimulations = toValidPgUUIDs(params.Filter.Stimulations)
		filter.Tasks = toValidPgUUIDs(params.Filter.Tasks)
		filter.AgeRanges = toValidPgUUIDs(params.Filter.AgeGroups)
	}

	dbCtx := ctx.Request().Context()

	ageGroups, err := dbh.Queries.GetAgeRangeDatasets(
		dbCtx,
		sqlc.GetAgeRangeDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve age ranges",
		})
	}

	conditions, err := dbh.Queries.CountConditionDatasets(
		dbCtx,
		sqlc.CountConditionDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve conditions",
		})
	}

	modalities, err := dbh.Queries.CountModalityDatasets(
		dbCtx,
		sqlc.CountModalityDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve modalities",
		})
	}

	stimulations, err := dbh.Queries.CountStimulationDatasets(
		dbCtx,
		sqlc.CountStimulationDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve stimulations",
		})
	}

	tasks, err := dbh.Queries.CountTaskDatasets(
		dbCtx,
		sqlc.CountTaskDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve tasks",
		})
	}

	response := FacetsResponse{
		AgeGroups:    make([]FacetAgeGroup, 0, len(ageGroups)),
		Conditions:   make([]FacetItem, 0, len(conditions)),
		Modalities:   make([]FacetItem, 0, len(modalities)),
		Stimulations: make([]FacetItem, 0, len(stimulations)),
		Tasks:        make([]FacetItem, 0, len(tasks)),
	}

	for _, ageGroup := range ageGroups {
		response.AgeGroups = append(response.AgeGroups, FacetAgeGroup{
			Id:    ageGroup.ID.String(),
			Name:  ageGroup.Name,
			Count: &ageGroup.DatasetCount,
			AgeRange: IntRange{
				Min: nullableInt32(ageGroup.AgeRange.Lower),
				Max: nullableInt32(ageGroup.AgeRange.Upper),
			},
		})
	}

	for _, c := range conditions {
		response.Conditions = append(response.Conditions, FacetItem{
			Id:    c.ID.String(),
			Name:  c.Name,
			Count: &c.DatasetCount,
		})
	}

	for _, m := range modalities {
		response.Modalities = append(response.Modalities, FacetItem{
			Id:    m.ID.String(),
			Name:  m.Name,
			Count: &m.DatasetCount,
		})
	}

	for _, t := range tasks {
		response.Tasks = append(response.Tasks, FacetItem{
			Id:    t.ID.String(),
			Name:  t.Name,
			Count: &t.DatasetCount,
		})
	}

	for _, s := range stimulations {
		response.Stimulations = append(response.Stimulations, FacetItem{
			Id:    s.ID.String(),
			Name:  s.Name,
			Count: &s.DatasetCount,
		})
	}

	return ctx.JSON(http.StatusOK, response)
}
