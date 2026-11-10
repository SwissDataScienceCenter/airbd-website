package main

import (
	"catalog/internal/api"
	"catalog/internal/oapi"
	"context"
	"errors"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/labstack/echo/v4"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	// Public facing HTTP server.
	e := echo.New()

	datasetsHandler, err := api.NewDatasetsHandler(ctx)
	if err != nil {
		e.Logger.Fatal("failed to initialize datasets handler: ", err)
	}
	defer datasetsHandler.Close()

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

	go func() {
		if err := i.Start("127.0.0.1:8081"); err != nil &&
			!errors.Is(err, http.ErrServerClosed) {
			i.Logger.Fatal(err)
		}
	}()

	// Wait for interrupt signal to gracefully shut down the server with a timeout of 10 seconds.
	<-ctx.Done()

	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := e.Shutdown(ctx); err != nil {
		e.Logger.Error("failed to stop server :8080", "error", err)
	}

	if err := i.Shutdown(ctx); err != nil {
		i.Logger.Error("failed to stop server :8081", "error", err)
	}
}
