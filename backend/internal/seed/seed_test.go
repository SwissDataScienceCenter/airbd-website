package seed

import (
	"catalog/internal/db"
	"context"
	"os"
	"strings"
	"sync"
	"testing"

	"github.com/jackc/pgx/v5/pgxpool"
)

// Integration test against a real PostgreSQL. Point SEED_TEST_DATABASE_URL at
// an empty, throwaway database, e.g.:
//
//	docker run --rm -d -p 5432:5432 -e POSTGRES_PASSWORD=test postgres:18.6-alpine
//	SEED_TEST_DATABASE_URL=postgres://postgres:test@localhost:5432/postgres go test ./internal/seed/
func testPool(t *testing.T) *pgxpool.Pool {
	t.Helper()

	url := os.Getenv("SEED_TEST_DATABASE_URL")
	if url == "" {
		t.Skip("SEED_TEST_DATABASE_URL not set")
	}

	ctx := context.Background()

	pool, err := pgxpool.New(ctx, url)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(pool.Close)

	if err := (&db.Database{PgxPool: pool}).Migrate(ctx); err != nil {
		t.Fatalf("migrating: %v", err)
	}

	return pool
}

func count(t *testing.T, pool *pgxpool.Pool, query string, args ...any) int {
	t.Helper()

	var n int
	if err := pool.QueryRow(context.Background(), query, args...).Scan(&n); err != nil {
		t.Fatalf("%s: %v", query, err)
	}

	return n
}

func TestSeedIsIdempotent(t *testing.T) {
	pool := testPool(t)
	ctx := context.Background()

	c, err := Parse(strings.NewReader(`{"records":[
		{"slug":"seed-test-a","Name":"A","Modalities":["SeedTest EEG","SeedTest EMG"],"Tasks":["SeedTest Rest"],
		 "Participants":5,"AgeRange":{"Min":18,"Max":30}},
		{"slug":"seed-test-b","Name":"B","Modalities":["SeedTest EEG"],"Custodians":["SeedTest Org"],
		 "AgeRange":{"Min":0,"Max":0}}
	]}`))
	if err != nil {
		t.Fatal(err)
	}

	// Concurrent runs must serialize on the advisory lock and not fail.
	var wg sync.WaitGroup
	errs := make(chan error, 3)
	for range 3 {
		wg.Go(func() {
			_, err := Seed(ctx, pool, c)
			errs <- err
		})
	}
	wg.Wait()
	close(errs)
	for err := range errs {
		if err != nil {
			t.Fatalf("seed: %v", err)
		}
	}

	if n := count(t, pool, `SELECT count(*) FROM datasets WHERE slug LIKE 'seed-test-%'`); n != 2 {
		t.Errorf("datasets = %d, want 2", n)
	}
	if n := count(t, pool, `SELECT count(*) FROM modalities WHERE name LIKE 'SeedTest %'`); n != 2 {
		t.Errorf("modalities = %d, want 2", n)
	}
	if n := count(t, pool, `SELECT count(*) FROM dataset_modalities dm JOIN datasets d ON d.id = dm.dataset_id WHERE d.slug LIKE 'seed-test-%'`); n != 3 {
		t.Errorf("dataset_modalities = %d, want 3", n)
	}

	// Inclusive range [18,30] is stored canonically as [18,31).
	if n := count(t, pool, `SELECT count(*) FROM datasets WHERE slug = 'seed-test-a' AND age_range = '[18,31)'::int4range AND participants = 5`); n != 1 {
		t.Error("seed-test-a has wrong age_range or participants")
	}
	if n := count(t, pool, `SELECT count(*) FROM datasets WHERE slug = 'seed-test-b' AND age_range = '[0,1)'::int4range AND participants IS NULL`); n != 1 {
		t.Error("seed-test-b should have age_range [0,1) and NULL participants")
	}

	// Re-seeding with changed fields updates in place.
	c.Records[0].Name = "A renamed"
	if _, err := Seed(ctx, pool, c); err != nil {
		t.Fatal(err)
	}
	if n := count(t, pool, `SELECT count(*) FROM datasets WHERE slug = 'seed-test-a' AND title = 'A renamed'`); n != 1 {
		t.Error("re-seed did not update the title")
	}
	if n := count(t, pool, `SELECT count(*) FROM datasets WHERE slug LIKE 'seed-test-%'`); n != 2 {
		t.Errorf("datasets after re-seed = %d, want 2", n)
	}
}

func TestSeedBundledCatalog(t *testing.T) {
	pool := testPool(t)

	c, err := LoadFile("../../../seed/catalog.json")
	if err != nil {
		t.Fatal(err)
	}

	stats, err := Seed(context.Background(), pool, c)
	if err != nil {
		t.Fatal(err)
	}

	if stats.Datasets != len(c.Records) {
		t.Errorf("stats.Datasets = %d, want %d", stats.Datasets, len(c.Records))
	}
}

// Value checks live in the database. These are rejected by the current schema
// (int4range bounds, VARCHAR(255)); the whole catalog must then roll back.
func TestSeedRejectedByDatabaseWritesNothing(t *testing.T) {
	pool := testPool(t)

	const ageRange = `,"AgeRange":{"Min":1,"Max":2}`

	cases := map[string]string{
		"age range inverted": `{"slug":"seed-reject","Name":"R","AgeRange":{"Min":10,"Max":5}}`,
		"name too long":      `{"slug":"seed-reject","Name":"` + strings.Repeat("x", 256) + `"` + ageRange + `}`,
		"modality too long":  `{"slug":"seed-reject","Name":"R","Modalities":["` + strings.Repeat("x", 256) + `"]` + ageRange + `}`,
	}

	for name, bad := range cases {
		t.Run(name, func(t *testing.T) {
			c, err := Parse(strings.NewReader(`{"records":[{"slug":"seed-reject-ok","Name":"OK"` + ageRange + `},` + bad + `]}`))
			if err != nil {
				t.Fatalf("parse: %v", err)
			}

			if _, err := Seed(context.Background(), pool, c); err == nil {
				t.Fatal("expected the database to reject the catalog")
			}

			if n := count(t, pool, `SELECT count(*) FROM datasets WHERE slug LIKE 'seed-reject%'`); n != 0 {
				t.Errorf("%d datasets written, want 0 (transaction should roll back)", n)
			}
		})
	}
}
