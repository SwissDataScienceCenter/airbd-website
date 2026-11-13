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
	Modalities    []FacetItem     `json:"modalities"`
	Conditions    []FacetItem     `json:"conditions"`
	Tasks         []FacetItem     `json:"tasks"`
	Stimulations  []FacetItem     `json:"stimulations"`
	Organizations []FacetItem     `json:"organizations"`
	AgeGroups     []FacetAgeGroup `json:"age_groups"`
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

var (
	// Age groups
	ageGroups = []FacetAgeGroup{}

	// Indexing by id
	ageGroupsByID = make(map[string]FacetAgeGroup)

	// Indexing by lower bounds
	ageGroupsByMin = make(map[int32]FacetAgeGroup)
)

func InitAgeGroups() {
	ageGroups = []FacetAgeGroup{
		{
			Id:   "1618efb0-b2f1-4975-8bc0-30fe24be02c5",
			Name: "Child (0-17)",
			AgeRange: IntRange{
				Min: new(int32(0)),
				Max: new(int32(17)),
			},
		},
		{
			Id:   "f533bca5-5b73-4f8e-baf0-6204269bde26",
			Name: "Adult (18-64)",
			AgeRange: IntRange{
				Min: new(int32(18)),
				Max: new(int32(64)),
			},
		},
		{
			Id:   "ca8892f1-996f-499e-adbe-0f776d152467",
			Name: "Senior (65+)",
			AgeRange: IntRange{
				Min: new(int32(65)),
			},
		},
	}

	for _, group := range ageGroups {
		ageGroupsByID[group.Id] = group

		if group.AgeRange.Min != nil {
			ageGroupsByMin[*group.AgeRange.Min] = group
		}
	}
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

func toPgInt4(value *int32) pgtype.Int4 {
	if value == nil {
		return pgtype.Int4{Valid: false}
	}

	return pgtype.Int4{
		Int32: *value,
		Valid: true,
	}
}

func toPgInt4Range(intRange IntRange) pgtype.Range[pgtype.Int4] {
	return pgtype.Range[pgtype.Int4]{
		Lower:     toPgInt4(intRange.Min),
		Upper:     toPgInt4(intRange.Max),
		LowerType: pgtype.Inclusive,
		UpperType: pgtype.Inclusive,
		Valid:     true,
	}
}

func toValidAgeGroupRanges(ids *[]oapi.UUID) []pgtype.Range[pgtype.Int4] {
	result := make([]pgtype.Range[pgtype.Int4], 0)

	if ids == nil {
		return result
	}

	for _, id := range *ids {
		if grp, ok := ageGroupsByID[id.String()]; ok {
			result = append(result, toPgInt4Range(grp.AgeRange))
		}
	}

	return result
}

func NewDatasetsHandler(ctx context.Context) (*DatasetsHandler, error) {
	handler := &DatasetsHandler{}
	handler.Pool = &db.Pool{}

	InitAgeGroups()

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

	if params.Filter != nil {
		filter.Conditions = toValidPgUUIDs(params.Filter.Conditions)
		filter.Modalities = toValidPgUUIDs(params.Filter.Modalities)
		filter.Stimulations = toValidPgUUIDs(params.Filter.Stimulations)
		filter.Tasks = toValidPgUUIDs(params.Filter.Tasks)
		filter.AgeRanges = toValidAgeGroupRanges(params.Filter.AgeGroups)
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

func (h *DatasetsHandler) GetDatasetFacets(
	ctx echo.Context,
	params oapi.GetDatasetFacetsParams,
) error {

	filter := sqlc.FilterDatasetsParams{}

	if params.Filter != nil {
		filter.Conditions = toValidPgUUIDs(params.Filter.Conditions)
		filter.Modalities = toValidPgUUIDs(params.Filter.Modalities)
		filter.Stimulations = toValidPgUUIDs(params.Filter.Stimulations)
		filter.Tasks = toValidPgUUIDs(params.Filter.Tasks)
		filter.AgeRanges = toValidAgeGroupRanges(params.Filter.AgeGroups)
	}

	dbCtx := ctx.Request().Context()

	modalities, err := h.Queries.CountModalityDatasets(
		dbCtx,
		sqlc.CountModalityDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve modalities",
		})
	}

	conditions, err := h.Queries.CountConditionDatasets(
		dbCtx,
		sqlc.CountConditionDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve conditions",
		})
	}

	tasks, err := h.Queries.CountTaskDatasets(
		dbCtx,
		sqlc.CountTaskDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve tasks",
		})
	}

	stimulations, err := h.Queries.CountStimulationDatasets(
		dbCtx,
		sqlc.CountStimulationDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve stimulations",
		})
	}

	response := FacetsResponse{
		Modalities:   make([]FacetItem, 0, len(modalities)),
		Conditions:   make([]FacetItem, 0, len(conditions)),
		Tasks:        make([]FacetItem, 0, len(tasks)),
		Stimulations: make([]FacetItem, 0, len(stimulations)),
		AgeGroups:    make([]FacetAgeGroup, 0, len(ageGroups)),
	}

	ageRanges, err := h.Queries.GetAgeRangeDatasets(
		dbCtx,
		sqlc.GetAgeRangeDatasetsParams(filter),
	)
	if err != nil {
		return ctx.JSON(http.StatusInternalServerError, map[string]string{
			"error": "Failed to retrieve age ranges",
		})
	}

	for _, m := range modalities {
		response.Modalities = append(response.Modalities, FacetItem{
			Id:    m.ID.String(),
			Name:  m.Name,
			Count: &m.DatasetCount,
		})
	}

	for _, c := range conditions {
		response.Conditions = append(response.Conditions, FacetItem{
			Id:    c.ID.String(),
			Name:  c.Name,
			Count: &c.DatasetCount,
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

	for _, ageRange := range ageRanges {
		if ageGroup, ok := ageGroupsByMin[ageRange.AgeGroupMin]; ok {
			response.AgeGroups = append(response.AgeGroups, FacetAgeGroup{
				Id:       ageGroup.Id,
				Name:     ageGroup.Name,
				Count:    &ageRange.DatasetCount,
				AgeRange: ageGroup.AgeRange,
			})
		}
	}

	return ctx.JSON(http.StatusOK, response)
}
