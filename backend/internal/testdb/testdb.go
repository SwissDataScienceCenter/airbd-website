// Package testdb starts a throwaway PostgreSQL in a container for tests.
// It needs only a running Docker daemon.
package testdb

import (
	"context"
	"testing"

	"github.com/stretchr/testify/require"
	"github.com/testcontainers/testcontainers-go"
	"github.com/testcontainers/testcontainers-go/modules/postgres"
)

// Start runs an empty PostgreSQL container that is removed when t finishes,
// and returns its connection URL (for db.NewDatabase or pgxpool.New).
// Each call starts a new container (a few seconds), so share one per test
// where you can.
func Start(t testing.TB) string {
	t.Helper()
	ctx := context.Background()

	ctr, err := postgres.Run(ctx, "postgres:18.6-alpine",
		postgres.WithDatabase("catalog"),
		postgres.WithUsername("catalog"),
		postgres.WithPassword("catalog"),
		postgres.BasicWaitStrategies(),
	)
	testcontainers.CleanupContainer(t, ctr)
	require.NoError(t, err)

	url, err := ctr.ConnectionString(ctx)
	require.NoError(t, err)

	return url
}
