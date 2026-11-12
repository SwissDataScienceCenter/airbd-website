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

	// Implementation.

	return ctx.JSON(200, map[string]interface{}{
		"results": []map[string]interface{}{
			{
				"id":            "3fa85f64-5717-4562-b3fc-2c963f66afa6",
				"slug":          "motor-imagery-eeg-stroke",
				"title":         "Motor imagery EEG in stroke rehabilitation",
				"organizations": []string{"Wyss Center for Bio and Neuroengineering"},
				"participants":  48,
				"modalities":    []string{"EEG", "EMG"},
				"conditions":    []string{"Stroke"},
				"tasks":         []string{"Motor imagery"},
				"stimulations":  []string{"Visual", "Auditory"},
				"age_range":     map[string]interface{}{"min": 31, "max": 64},
				"updated_at":    "2026-11-04T23:30:00Z",
			},
			{
				"id":            "7b2e91a4-8c63-4d5f-a129-6e4f3b82c701",
				"slug":          "resting-state-eeg-alzheimers",
				"title":         "Resting-state EEG analysis in Alzheimer's disease",
				"organizations": []string{"Human Brain Project"},
				"participants":  72,
				"modalities":    []string{"EEG", "MRI", "fMRI"},
				"conditions":    []string{"Alzheimer's disease"},
				"tasks":         []string{"Resting-state"},
				"stimulations":  []string{"Visual", "Auditory"},
				"age_range":     map[string]interface{}{"min": 55, "max": 80},
				"updated_at":    "2025-10-28T14:20:00Z",
			},
		},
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
