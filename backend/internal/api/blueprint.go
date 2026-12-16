package api

import (
	"catalog/internal/db"
	"catalog/internal/oapi"
	"catalog/internal/seed"
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"
	"sync/atomic"
	"time"

	"catalog/internal/db/sqlc"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
	"github.com/labstack/echo/v4"
)

type DatasetsHandler struct {
	database atomic.Pointer[db.Database]
}

type FacetItem struct {
	Id              string `json:"id"`
	Name            string `json:"name"`
	Count           *int64 `json:"count,omitempty"`
	AvailableCount  *int64 `json:"available,omitempty"`
	AdditionalCount *int64 `json:"additional,omitempty"`
}

// IntRange is an inclusive age range. A missing Max means no upper limit.
type IntRange struct {
	Min *int32 `json:"min"`
	Max *int32 `json:"max,omitempty"`
}

// DatasetAgeRange is an inclusive age range; datasets always have both bounds.
type DatasetAgeRange struct {
	Min int32 `json:"min"`
	Max int32 `json:"max"`
}

// inclusiveRange converts a Postgres int4range, which is stored canonically as
// [lower, upper), into inclusive bounds. Unbounded ends become nil.
func inclusiveRange(r pgtype.Range[pgtype.Int4]) IntRange {
	var out IntRange

	if r.LowerType != pgtype.Unbounded && r.Lower.Valid {
		v := r.Lower.Int32
		if r.LowerType == pgtype.Exclusive {
			v++
		}
		out.Min = &v
	}

	if r.UpperType != pgtype.Unbounded && r.Upper.Valid {
		v := r.Upper.Int32
		if r.UpperType == pgtype.Exclusive {
			v--
		}
		out.Max = &v
	}

	return out
}

// datasetAgeRange converts a dataset's age range, which the database requires
// to be bounded on both ends.
func datasetAgeRange(r pgtype.Range[pgtype.Int4]) (DatasetAgeRange, error) {
	ir := inclusiveRange(r)
	if !r.Valid || ir.Min == nil || ir.Max == nil {
		return DatasetAgeRange{}, errors.New("dataset age range is not bounded on both ends")
	}
	return DatasetAgeRange{Min: *ir.Min, Max: *ir.Max}, nil
}

type FacetAgeGroup struct {
	Id              string   `json:"id"`
	Name            string   `json:"name"`
	Count           *int64   `json:"count,omitempty"`
	AvailableCount  *int64   `json:"available,omitempty"`
	AdditionalCount *int64   `json:"additional,omitempty"`
	AgeRange        IntRange `json:"age_range"`
}

type FacetsResponse struct {
	AgeGroups    []FacetAgeGroup `json:"age_groups"`
	Conditions   []FacetItem     `json:"conditions"`
	Modalities   []FacetItem     `json:"modalities"`
	Stimulations []FacetItem     `json:"stimulations"`
	Tasks        []FacetItem     `json:"tasks"`
}

type DatasetSummary struct {
	Id            string          `json:"id"`
	Slug          string          `json:"slug"`
	Title         string          `json:"title"`
	Participants  *int32          `json:"participants"`
	AgeRange      DatasetAgeRange `json:"age_range"`
	Modalities    []string        `json:"modalities"`
	Conditions    []string        `json:"conditions"`
	Tasks         []string        `json:"tasks"`
	Stimulations  []string        `json:"stimulations"`
	Organizations []string        `json:"organizations"`
	UpdatedAt     time.Time       `json:"updated_at"`
}

type DatasetRecord struct {
	Id            string          `json:"id"`
	Slug          string          `json:"slug"`
	Title         string          `json:"title"`
	Description   *string         `json:"description,omitempty"`
	Participants  *int32          `json:"participants"`
	AgeRange      DatasetAgeRange `json:"age_range"`
	Organizations []string        `json:"organizations"`
	Modalities    []string        `json:"modalities"`
	Conditions    []string        `json:"conditions"`
	Tasks         []string        `json:"tasks"`
	Stimulations  []string        `json:"stimulations"`
	UpdatedAt     time.Time       `json:"updated_at"`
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

func (h *DatasetsHandler) Initialize(ctx context.Context, dbURL string, catalog *seed.Catalog) error {
	// Initialize database.
	database_, err := db.NewDatabase(ctx, dbURL, 30*time.Second)

	if err != nil {
		return fmt.Errorf("initializing database: %w", err)
	}

	// Apply migrations.
	if err := database_.Migrate(ctx); err != nil {
		database_.Close()
		return fmt.Errorf("migrating database: %w", err)
	}

	// Seed catalog during initialization if one is provided, so a pod only
	// becomes /ready once its catalog is in the database.
	if catalog != nil {
		stats, err := seed.Seed(ctx, database_.PgxPool, catalog)
		if err != nil {
			return err
		}
		log.Printf("Seeded catalog: %s", stats)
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
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve dataset",
		})
	}

	results := make([]DatasetSummary, 0, len(datasets))

	for _, dataset := range datasets {
		ageRange, err := datasetAgeRange(dataset.AgeRange)
		if err != nil {
			return ctx.JSON(http.StatusInternalServerError, map[string]string{
				"error": "Failed to retrieve dataset",
			})
		}

		results = append(results, DatasetSummary{
			Id:            dataset.ID.String(),
			Slug:          dataset.Slug,
			Title:         dataset.Title,
			Participants:  nullableInt32(dataset.Participants),
			Organizations: dataset.Organizations,
			Modalities:    dataset.Modalities,
			Stimulations:  dataset.Stimulations,
			Conditions:    dataset.Conditions,
			Tasks:         dataset.Tasks,
			AgeRange:      ageRange,
			UpdatedAt:     dataset.UpdatedAt.Time,
		})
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

	// Convert to pgtype.UUID
	var pgDatasetId pgtype.UUID
	if err := pgDatasetId.Scan(datasetId.String()); err != nil {
		return ctx.JSON(http.StatusBadRequest, map[string]string{
			"error": "Invalid dataset ID",
		})
	}

	dataset, err := dbh.Queries.GetDataset(dbCtx, pgDatasetId)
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

	ageRange, err := datasetAgeRange(dataset.AgeRange)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve dataset",
		})
	}

	response := DatasetRecord{
		Id:            dataset.ID.String(),
		Slug:          dataset.Slug,
		Title:         dataset.Title,
		Description:   nullableString(dataset.Description),
		Participants:  nullableInt32(dataset.Participants),
		Modalities:    dataset.Modalities,
		Conditions:    dataset.Conditions,
		Tasks:         dataset.Tasks,
		Stimulations:  dataset.Stimulations,
		Organizations: dataset.Organizations,
		AgeRange:      ageRange,
		UpdatedAt:     dataset.UpdatedAt.Time,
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
		filter.Modalities = toValidPgUUIDs(params.Filter.Modalities)
		filter.Conditions = toValidPgUUIDs(params.Filter.Conditions)
		filter.Stimulations = toValidPgUUIDs(params.Filter.Stimulations)
		filter.Tasks = toValidPgUUIDs(params.Filter.Tasks)
		filter.AgeRanges = toValidPgUUIDs(params.Filter.AgeGroups)
	}

	dbCtx := ctx.Request().Context()

	ageGroups, err := dbh.Queries.GetAgeRangeDatasets(
		dbCtx,
		sqlc.GetAgeRangeDatasetsParams{
			Modalities:   filter.Modalities,
			Conditions:   filter.Conditions,
			Stimulations: filter.Stimulations,
			Tasks:        filter.Tasks,
			AgeRanges:    filter.AgeRanges,
		},
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve age groups",
		})
	}

	conditions, err := dbh.Queries.CountConditionDatasets(
		dbCtx,
		sqlc.CountConditionDatasetsParams{
			Modalities:   filter.Modalities,
			Conditions:   filter.Conditions,
			Stimulations: filter.Stimulations,
			Tasks:        filter.Tasks,
			AgeRanges:    filter.AgeRanges,
		},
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
		sqlc.CountStimulationDatasetsParams{
			Modalities:   filter.Modalities,
			Conditions:   filter.Conditions,
			Stimulations: filter.Stimulations,
			Tasks:        filter.Tasks,
			AgeRanges:    filter.AgeRanges,
		},
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve stimulations",
		})
	}

	tasks, err := dbh.Queries.CountTaskDatasets(
		dbCtx,
		sqlc.CountTaskDatasetsParams{
			Modalities:   filter.Modalities,
			Conditions:   filter.Conditions,
			Stimulations: filter.Stimulations,
			Tasks:        filter.Tasks,
			AgeRanges:    filter.AgeRanges,
		},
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
		count := ageGroup.AvailableCount - ageGroup.AdditionalCount
		response.AgeGroups = append(response.AgeGroups, FacetAgeGroup{
			Id:              ageGroup.ID.String(),
			Name:            ageGroup.Name,
			Count:           &count,
			AvailableCount:  &ageGroup.AvailableCount,
			AdditionalCount: &ageGroup.AdditionalCount,
			AgeRange:        inclusiveRange(ageGroup.AgeRange),
		})
	}

	for _, c := range conditions {
		count := c.AvailableCount - c.AdditionalCount
		response.Conditions = append(response.Conditions, FacetItem{
			Id:              c.ID.String(),
			Name:            c.Name,
			Count:           &count,
			AvailableCount:  &c.AvailableCount,
			AdditionalCount: &c.AdditionalCount,
		})
	}

	for _, m := range modalities {
		count := m.AvailableCount - m.AdditionalCount
		response.Modalities = append(response.Modalities, FacetItem{
			Id:              m.ID.String(),
			Name:            m.Name,
			Count:           &count,
			AvailableCount:  &m.AvailableCount,
			AdditionalCount: &m.AdditionalCount,
		})
	}

	for _, t := range tasks {
		count := t.AvailableCount - t.AdditionalCount
		response.Tasks = append(response.Tasks, FacetItem{
			Id:              t.ID.String(),
			Name:            t.Name,
			Count:           &count,
			AvailableCount:  &t.AvailableCount,
			AdditionalCount: &t.AdditionalCount,
		})
	}

	for _, s := range stimulations {
		count := s.AvailableCount - s.AdditionalCount
		response.Stimulations = append(response.Stimulations, FacetItem{
			Id:              s.ID.String(),
			Name:            s.Name,
			Count:           &count,
			AvailableCount:  &s.AvailableCount,
			AdditionalCount: &s.AdditionalCount,
		})
	}

	return ctx.JSON(http.StatusOK, response)
}
