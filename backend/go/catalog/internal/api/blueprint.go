package api

import (
	"catalog/internal/oapi"

	"github.com/labstack/echo/v4"
)

type CatalogHandler struct {
	// Database connection, query repository, etc.
}

func NewCatalogHandler() *CatalogHandler {
	return &CatalogHandler{}
}

func (h *CatalogHandler) GetCatalogMetadata(
	ctx echo.Context,
	params oapi.GetCatalogMetadataParams,
) error {

	// Your implementation goes here.

	return ctx.JSON(200, map[string]interface{}{
		"total":   0,
		"limit":   20,
		"offset":  0,
		"results": []interface{}{},
	})
}
