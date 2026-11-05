package main

import (
	"catalog/internal/api"
	"catalog/internal/oapi"
	"errors"
	"net/http"

	"github.com/labstack/echo/v4"
)

func main() {
	// Public facing HTTP server.
	e := echo.New()

	datasetsHandler := api.NewDatasetsHandler()
	oapi.RegisterHandlers(e, datasetsHandler)

	// Internal HTTP server.
	i := echo.New()

	i.GET("/health", func(c echo.Context) error {
		return c.NoContent(http.StatusOK)
	})

	// Start both servers, internal server accepts requests only from localhost.
	go func() {
		if err := e.Start(":8080"); err != nil &&
			!errors.Is(err, http.ErrServerClosed) {
			e.Logger.Error(err)
		}
	}()

	if err := i.Start("127.0.0.1:8081"); err != nil &&
		!errors.Is(err, http.ErrServerClosed) {
		i.Logger.Fatal(err)
	}
}
