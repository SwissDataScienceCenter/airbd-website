package api

import (
	"catalog/internal/oapi"
	"context"
	"fmt"
	"time"

	"catalog/internal/db"

	"github.com/labstack/echo/v4"
)

type DatasetsHandler struct {
	Pool *db.Pool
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
		"total":  2,
		"limit":  20,
		"offset": 0,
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

func (h *DatasetsHandler) GetDataset(
	ctx echo.Context,
	datasetID oapi.DatasetId,
) error {

	// Implementation.
	switch datasetID.String() {
	case "3fa85f64-5717-4562-b3fc-2c963f66afa6":
		return ctx.JSON(200, map[string]interface{}{
			"id":            datasetID,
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
			"description":   "This dataset contains EEG and EMG recordings from stroke patients performing motor imagery tasks.\nThe data was collected over multiple sessions and includes detailed annotations of the experimental conditions.\n",
			"metadata":      map[string]interface{}{},
		})
	case "7b2e91a4-8c63-4d5f-a129-6e4f3b82c701":
		return ctx.JSON(200, map[string]interface{}{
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
			"description":   "This dataset contains resting-state EEG recordings from patients diagnosed with Alzheimer's disease.\nThe data includes multiple sessions and is accompanied by MRI and fMRI scans for comprehensive analysis.\n",
			"metadata":      map[string]interface{}{},
			"updated_at":    "2025-10-28T14:20:00Z",
		})
	default:
		return ctx.JSON(404, map[string]interface{}{
			"error": "Dataset not found",
		})
	}
}

func (h *DatasetsHandler) GetDatasetFacets(
	ctx echo.Context,
) error {
	return ctx.JSON(200, map[string]interface{}{
		"modalities": []map[string]interface{}{
			{"name": "EEG", "count": 2, "id": "abcd1234-5678-90ab-cdef-1234567890ab"},
			{"name": "EMG", "count": 1, "id": "efab5678-9012-3456-7890-1234567890cd"},
			{"name": "MRI", "count": 1, "id": "adef9012-3456-7890-1234-5678901234ef"},
			{"name": "fMRI", "count": 1, "id": "abcd1234-5678-91ab-cdef-1234567890ab"},
		},
		"conditions": []map[string]interface{}{
			{"name": "Stroke", "count": 1, "id": "abcd1234-5678-92ab-cdef-1234567890ab"},
			{"name": "Alzheimer's disease", "count": 1, "id": "abcd1234-5678-93ab-cdef-1234567890ab"},
		},
		"tasks": []map[string]interface{}{
			{"name": "Motor imagery", "count": 1, "id": "abcd1234-5678-94ab-cdef-1234567890ab"},
			{"name": "Resting-state", "count": 1, "id": "abcd1234-5678-95ab-cdef-1234567890ab"},
		},
		"stimulations": []map[string]interface{}{
			{"name": "Visual", "count": 1, "id": "abcd1234-5678-96ab-cdef-1234567890ab"},
			{"name": "Auditory", "count": 1, "id": "abcd1234-5678-97ab-cdef-1234567890ab"},
		},
		"age_groups": []map[string]interface{}{
			{"name": "Child 0-17", "count": 10, "id": "abcd1234-5678-98ab-cdef-1234567890ab"},
			{"name": "Adult 31-64", "count": 89, "id": "abcd1234-5678-99ab-cdef-1234567890ab"},
			{"name": "Senior 65+", "count": 5, "id": "abcd1234-5678-10ab-cdef-1234567890ab"},
		},
	})
}
