package main

import (
	"catalog/internal/api"
	"catalog/internal/oapi"
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/labstack/echo/v4"
)

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
}

func run() error {
	ctx, stop := signal.NotifyContext(
		context.Background(),
		os.Interrupt,
		syscall.SIGTERM,
	)
	defer stop()

	// Configure HTTP server.
	e := echo.New()
	e.Server.ReadHeaderTimeout = 5 * time.Second
	e.Server.IdleTimeout = 60 * time.Second

	// Create API handler.
	datasetsHandler := api.NewDatasetsHandler()

	// API v1 endpoint.
	oapi.RegisterHandlersWithBaseURL(e, datasetsHandler, "/api/v1")

	// Health endpoint: the HTTP server is alive.
	e.GET("/health", func(c echo.Context) error {
		return c.NoContent(http.StatusOK)
	})

	// Readiness endpoint: the application is initialized and ready.
	e.GET("/ready", func(c echo.Context) error {
		dbh, err := datasetsHandler.GetDatabaseHandle()

		if err != nil {
			return c.NoContent(http.StatusServiceUnavailable)
		}

		return c.JSON(http.StatusOK, map[string]int64{
			"databaseVersion": dbh.DbVersion,
		})
	})

	serverErrors := make(chan error, 1)

	// Note: server startup errors are checked after initialization, which may delay error
	// reporting. We prefer this simpler approach to avoid additional synchronization;
	// initialization is expected to be bounded, and server startup errors are unlikely
	// in a dedicated container.
	go func() {
		if err := e.Start(":8080"); err != nil &&
			!errors.Is(err, http.ErrServerClosed) {
			serverErrors <- fmt.Errorf("HTTP server: %w", err)
		}
	}()

	// Initialize API.
	if err := datasetsHandler.Initialize(ctx); err != nil {
		if ctx.Err() != nil {
			e.Logger.Info("shutdown signal received during initialization")
		}

		shutdownCtx, cancel := context.WithTimeout(
			context.Background(),
			10*time.Second,
		)
		defer cancel()

		if shutdownErr := e.Shutdown(shutdownCtx); shutdownErr != nil {
			return errors.Join(
				fmt.Errorf("initializing API: %w", err),
				fmt.Errorf("HTTP server shutdown: %w", shutdownErr),
			)
		}

		return fmt.Errorf("initializing API: %w", err)
	}

	dbh, err := datasetsHandler.GetDatabaseHandle()
	if err != nil {
		return fmt.Errorf("getting database handle: %w", err)
	}
	defer dbh.Close()

	// Wait for termination or server failure.
	select {
	case <-ctx.Done():
		e.Logger.Info("shutdown signal received")

	case err := <-serverErrors:
		e.Logger.Error(err)
	}

	// Graceful shutdown.
	shutdownCtx, cancel := context.WithTimeout(
		context.Background(),
		10*time.Second,
	)
	defer cancel()

	if err := e.Shutdown(shutdownCtx); err != nil {
		return fmt.Errorf("HTTP server shutdown failed: %w", err)
	}

	return nil
}
