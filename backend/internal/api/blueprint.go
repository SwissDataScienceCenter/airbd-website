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
				"id":             "3fa85f64-5717-4562-b3fc-2c963f66afa6",
				"slug":           "motor-imagery-eeg-stroke",
				"title":          "Motor imagery EEG in stroke rehabilitation",
				"organization":   "Wyss Center for Bio and Neuroengineering",
				"participants":   48,
				"modalities":     []string{"EEG", "EMG"},
				"conditions":     "Stroke",
				"label_coverage": "100%",
				"updated_at":     "2026-11-04T23:30:00Z",
			},
			{
				"id":             "7b2e91a4-8c63-4d5f-a129-6e4f3b82c701",
				"slug":           "resting-state-eeg-alzheimers",
				"title":          "Resting-state EEG analysis in Alzheimer's disease",
				"organization":   "Human Brain Project",
				"participants":   72,
				"modalities":     []string{"EEG", "MRI", "fMRI"},
				"conditions":     "Alzheimer's disease",
				"label_coverage": "86%",
				"updated_at":     "2025-10-28T14:20:00Z",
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
			"id":             datasetID,
			"slug":           "motor-imagery-eeg-stroke",
			"title":          "Motor imagery EEG in stroke rehabilitation",
			"organization":   "Wyss Center for Bio and Neuroengineering",
			"participants":   48,
			"modalities":     []string{"EEG", "EMG"},
			"conditions":     "Stroke",
			"label_coverage": "100%",
			"updated_at":     "2026-11-04T23:30:00Z",
			"description":    "This dataset contains EEG and EMG recordings from stroke patients performing motor imagery tasks.\nThe data was collected over multiple sessions and includes detailed annotations of the experimental conditions.\n",
			"metadata":       map[string]interface{}{},
		})
	case "7b2e91a4-8c63-4d5f-a129-6e4f3b82c701":
		return ctx.JSON(200, map[string]interface{}{
			"id":             "7b2e91a4-8c63-4d5f-a129-6e4f3b82c701",
			"slug":           "resting-state-eeg-alzheimers",
			"title":          "Resting-state EEG analysis in Alzheimer's disease",
			"organization":   "Human Brain Project",
			"participants":   72,
			"modalities":     []string{"EEG", "MRI", "fMRI"},
			"conditions":     "Alzheimer's disease",
			"label_coverage": "86%",
			"updated_at":     "2025-10-28T14:20:00Z",
		})
	default:
		return ctx.JSON(404, map[string]interface{}{
			"error": "Dataset not found",
		})
	}
}
