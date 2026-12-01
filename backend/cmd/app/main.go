package main

import (
	"catalog/internal/api"
	"catalog/internal/db"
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

	serverErrors := make(chan error, 2)

	// Create HTTP servers.
	e := echo.New()
	e.Server.ReadHeaderTimeout = 5 * time.Second
	e.Server.IdleTimeout = 60 * time.Second

	i := echo.New()
	i.Server.ReadHeaderTimeout = 5 * time.Second
	i.Server.IdleTimeout = 60 * time.Second

	// Register internal health endpoint before starting.
	i.GET("/health", func(c echo.Context) error {
		return c.NoContent(http.StatusOK)
	})

	// Start internal server immediately.
	go func() {
		if err := i.Start(":8081"); err != nil &&
			!errors.Is(err, http.ErrServerClosed) {
			serverErrors <- fmt.Errorf("internal HTTP server: %w", err)
		}
	}()

	// Initialize database.
	database, err := db.NewDatabase(ctx, 30*time.Second)
	if err != nil {
		return fmt.Errorf("initializing database: %w", err)
	}
	defer database.Close()

	// Apply migrations.
	if err := database.Migrate(ctx); err != nil {
		return fmt.Errorf("migrating database: %w", err)
	}

	// Register readiness endpoint.
	i.GET("/ready", func(c echo.Context) error {
		ctx := c.Request().Context()

		if err := database.PgxPool.Ping(ctx); err != nil {
			return c.NoContent(http.StatusServiceUnavailable)
		}

		return c.JSON(http.StatusOK, map[string]int64{
			"databaseVersion": database.DbVersion,
		})
	})

	// Initialize public handler.
	datasetsHandler, err := api.NewDatasetsHandler(
		ctx,
		database.Queries,
	)
	if err != nil {
		return fmt.Errorf("initializing datasets handler: %w", err)
	}

	// Public API is served under /api/v1 (matches servers.url in apispec.yaml)
	// so that ingresses/proxies can route without rewriting paths.
	oapi.RegisterHandlersWithBaseURL(e, datasetsHandler, "/api/v1")

	// Start public server.
	go func() {
		if err := e.Start(":8080"); err != nil &&
			!errors.Is(err, http.ErrServerClosed) {
			serverErrors <- fmt.Errorf("public HTTP server: %w", err)
		}
	}()

	// Wait for termination or server failure.
	select {
	case <-ctx.Done():
		e.Logger.Info("shutdown signal received")

	case err := <-serverErrors:
		e.Logger.Error(err)
		stop()
	}

	// Shutdown both HTTP servers.
	shutdownCtx, cancel := context.WithTimeout(
		context.Background(),
		10*time.Second,
	)
	defer cancel()

	if err := e.Shutdown(shutdownCtx); err != nil {
		e.Logger.Error("public server shutdown failed", "error", err)
	}

	if err := i.Shutdown(shutdownCtx); err != nil {
		i.Logger.Error("internal server shutdown failed", "error", err)
	}

	return nil
}
