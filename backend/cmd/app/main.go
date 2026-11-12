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

	// Public-facing HTTP server.
	e := echo.New()
	e.Server.ReadHeaderTimeout = 5 * time.Second
	e.Server.IdleTimeout = 60 * time.Second

	datasetsHandler, err := api.NewDatasetsHandler(ctx)
	if err != nil {
		return fmt.Errorf("initializing datasets handler: %w", err)
	}
	defer datasetsHandler.Close()

	oapi.RegisterHandlers(e, datasetsHandler)

	// Internal HTTP server (localhost only).
	i := echo.New()
	i.Server.ReadHeaderTimeout = 5 * time.Second
	i.Server.IdleTimeout = 60 * time.Second

	i.GET("/health", func(c echo.Context) error {
		return c.NoContent(http.StatusOK)
	})

	if ctx.Err() != nil {
		return nil
	}

	// Start both servers.
	serverErrors := make(chan error, 2)

	go func() {
		if err := e.Start(":8080"); err != nil &&
			!errors.Is(err, http.ErrServerClosed) {
			serverErrors <- fmt.Errorf("public HTTP server: %w", err)
		}
	}()

	go func() {
		if err := i.Start("127.0.0.1:8081"); err != nil &&
			!errors.Is(err, http.ErrServerClosed) {
			serverErrors <- fmt.Errorf("internal HTTP server: %w", err)
		}
	}()

	// Wait for termination signal or server failure.
	select {
	case <-ctx.Done():
		e.Logger.Info("shutdown signal received")

	case err := <-serverErrors:
		e.Logger.Error(err)
		stop()
	}

	// Graceful shutdown (10-second deadline).
	shutdownCtx, cancel := context.WithTimeout(
		context.Background(),
		10*time.Second,
	)
	defer cancel()

	if err := e.Shutdown(shutdownCtx); err != nil {
		e.Logger.Error("failed to stop public HTTP server", "error", err)
	}

	if err := i.Shutdown(shutdownCtx); err != nil {
		i.Logger.Error("failed to stop internal HTTP server", "error", err)
	}

	return nil
}
