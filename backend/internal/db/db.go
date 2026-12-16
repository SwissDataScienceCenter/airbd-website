package db

import (
	"catalog/internal/db/sqlc"
	"context"
	"embed"
	"errors"
	"fmt"
	"io/fs"
	"log"
	"net"
	"net/url"
	"os"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jackc/pgx/v5/stdlib"
	"github.com/pressly/goose/v3"
	"github.com/pressly/goose/v3/lock"
)

type Database struct {
	PgxPool   *pgxpool.Pool
	DbVersion int64
	Queries   *sqlc.Queries
	closeOnce sync.Once
}

// URLFromEnv builds the database connection URL from the POSTGRES_*
// environment variables.
func URLFromEnv() (string, error) {
	database, ok := os.LookupEnv("POSTGRES_DB")
	if !ok {
		return "", fmt.Errorf("POSTGRES_DB environment variable not set")
	}

	username, ok := os.LookupEnv("POSTGRES_USER")
	if !ok {
		return "", fmt.Errorf("POSTGRES_USER environment variable not set")
	}

	var passwordStr string

	if passwordFile, ok := os.LookupEnv("POSTGRES_PASSWORD_FILE"); ok {
		password, err := os.ReadFile(passwordFile)
		if err != nil {
			return "", fmt.Errorf("error reading password file: %w", err)
		}
		passwordStr = strings.TrimRight(string(password), "\r\n")
	} else if password, ok := os.LookupEnv("POSTGRES_PASSWORD"); ok {
		passwordStr = password
	} else {
		return "", fmt.Errorf(
			"neither POSTGRES_PASSWORD_FILE nor POSTGRES_PASSWORD environment variable is set",
		)
	}

	host, ok := os.LookupEnv("POSTGRES_HOST")
	if !ok {
		return "", fmt.Errorf("POSTGRES_HOST environment variable not set")
	}

	portStr, ok := os.LookupEnv("POSTGRES_PORT")
	if !ok {
		portStr = "5432" // Default PostgreSQL port
	}

	var port uint64
	port, err := strconv.ParseUint(portStr, 10, 16)
	if err != nil || port == 0 {
		return "", fmt.Errorf("invalid POSTGRES_PORT value: %q", portStr)
	}

	connURL := url.URL{
		Scheme: "postgres",
		User:   url.UserPassword(username, passwordStr),
		Host:   net.JoinHostPort(host, strconv.FormatUint(uint64(port), 10)),
		Path:   "/" + database,
	}

	return connURL.String(), nil
}

// NewDatabase connects to connURL, retrying until the database answers or
// maxWait elapses.
func NewDatabase(ctx context.Context, connURL string, maxWait time.Duration) (*Database, error) {
	h := &Database{}
	ctx, cancel := context.WithTimeout(ctx, maxWait)
	defer cancel()

	config, err := pgxpool.ParseConfig(connURL)

	if err != nil {
		return nil, fmt.Errorf("error parsing DB config: %w", err)
	}

	// Set connection pool parameters as needed
	config.MaxConns = 10
	config.MinConns = 0
	config.MaxConnLifetime = time.Hour
	config.MaxConnIdleTime = 30 * time.Minute
	config.HealthCheckPeriod = time.Minute
	config.MaxConnLifetimeJitter = time.Minute
	config.ConnConfig.ConnectTimeout = 10 * time.Second
	config.PingTimeout = 10 * time.Second

	// !!! PgBouncer compatibility considerations:
	//
	// If PgBouncer is introduced in the future:
	//
	// - Older PgBouncer versions (< 1.21.0) do not support protocol-level
	//   prepared statement tracking in transaction pooling.
	//
	// - For transaction pooling, pgx's automatic prepared statement caching
	//   should be disabled (QueryExecModeExec), unless PgBouncer is configured
	//   with max_prepared_statements > 0 and supports protocol-level tracking:
	//
	//	 if strings.EqualFold(os.Getenv("POSTGRES_QUERY_EXEC_MODE"), "transaction") {
	//	   config.ConnConfig.DefaultQueryExecMode = pgx.QueryExecModeExec
	//   }
	//
	// - IMPORTANT: NewPostgresSessionLocker() uses PostgreSQL session-level
	//   advisory locks. These require a persistent PostgreSQL session and are
	//   NOT compatible with PgBouncer transaction pooling.
	//
	// - Database migrations must therefore use a direct PostgreSQL connection
	//   or a separate PgBouncer session-pooled connection.
	//
	// See:
	// https://www.pgbouncer.org/config.html#max_prepared_statements
	// https://github.com/jackc/pgx/blob/master/doc.go

	pool, err := pgxpool.NewWithConfig(ctx, config)
	if err != nil {
		return nil, fmt.Errorf("error creating DB pool: %w", err)
	}

	delay := 500 * time.Millisecond

	for {
		pingCtx, cancelPing := context.WithTimeout(ctx, 10*time.Second)
		err = pool.Ping(pingCtx)
		cancelPing()

		if err == nil {
			h.PgxPool = pool
			h.Queries = sqlc.New(pool)
			return h, nil
		}

		select {
		case <-ctx.Done():
			pool.Close()
			return nil, fmt.Errorf("db not ready after %s: %w", maxWait, ctx.Err())

		case <-time.After(delay):
		}

		delay = min(delay*2, 5*time.Second)
	}
}

func (h *Database) Close() {
	h.closeOnce.Do(func() {
		if h.PgxPool != nil {
			h.PgxPool.Close()
			log.Println("Database connection pool closed.")
		}
	})
}

//go:embed migrations/*.sql
var migrationFS embed.FS

func (h *Database) Migrate(ctx context.Context) (err error) {
	if h.PgxPool == nil {
		return errors.New("cannot run migrations: database pool is not initialized")
	}

	fsys, err := fs.Sub(migrationFS, "migrations")
	if err != nil {
		return fmt.Errorf("opening embedded migrations: %w", err)
	}

	sqlDB := stdlib.OpenDBFromPool(h.PgxPool)
	defer func() {
		if closeErr := sqlDB.Close(); closeErr != nil {
			err = errors.Join(err, fmt.Errorf("closing SQL DB adapter: %w", closeErr))
		}
	}()

	locker, err := lock.NewPostgresSessionLocker()
	if err != nil {
		return fmt.Errorf("creating migration locker: %w", err)
	}

	provider, err := goose.NewProvider(
		goose.DialectPostgres,
		sqlDB,
		fsys,
		goose.WithSessionLocker(locker),
	)
	if err != nil {
		return fmt.Errorf("creating migration provider: %w", err)
	}

	if _, err := provider.Up(ctx); err != nil {
		return fmt.Errorf("applying migrations: %w", err)
	}

	version, err := goose.GetDBVersionContext(ctx, sqlDB)
	if err != nil {
		return fmt.Errorf("getting migration version: %w", err)
	}
	h.DbVersion = version

	return nil
}
