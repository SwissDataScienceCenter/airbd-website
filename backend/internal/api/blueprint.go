package api

import (
	"catalog/internal/oapi"

	"github.com/labstack/echo/v4"
)

type DatasetsHandler struct {
	// Database connection, query repository, etc.
}

func NewDatasetsHandler() *DatasetsHandler {
	return &DatasetsHandler{}
}

func (h *DatasetsHandler) GetDatasets(
	ctx echo.Context,
	params oapi.GetDatasetsParams,
) error {

	// Implementation.

	return ctx.JSON(200, map[string]interface{}{
		"total":   0,
		"limit":   20,
		"offset":  0,
		"results": []interface{}{},
	})
}

func (h *DatasetsHandler) GetDataset(
	ctx echo.Context,
	datasetID oapi.DatasetId,
) error {

	// Implementation.

	return ctx.JSON(200, map[string]interface{}{
		"id": datasetID,
	})
}
