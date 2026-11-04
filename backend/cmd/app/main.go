package main

import (
	"catalog/internal/api"
	"catalog/internal/oapi"

	"github.com/labstack/echo/v4"
)

func main() {
	e := echo.New()

	// Instantiate your application handlers.
	catalogHandler := api.NewCatalogHandler()

	// Register generated OpenAPI routes.
	oapi.RegisterHandlers(e, catalogHandler)

	// Start HTTP server.
	e.Logger.Fatal(e.Start(":8080"))
}
