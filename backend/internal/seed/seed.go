package seed

import (
	"catalog/internal/db/sqlc"
	"context"
	"fmt"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"
)

// namespace must stay equal to NAMESPACE in seed/seed-datasets.py so both
// seeders produce the same ids.
var namespace = uuid.MustParse("d2c6b9c0-9f3e-4d81-a832-5d8b1e8c1234")

// stableID returns uuid5(namespace, "<kind>:<key>").
func stableID(kind, key string) pgtype.UUID {
	return pgtype.UUID{Bytes: uuid.NewSHA1(namespace, []byte(kind+":"+key)), Valid: true}
}

// Kind identifies a type of lookup entity (facet). Its value is part of the
// entity's stable id, so existing values must never change.
type Kind string

const (
	KindModality     Kind = "modality"
	KindStimulation  Kind = "stimulation"
	KindCondition    Kind = "condition"
	KindTask         Kind = "task"
	KindOrganization Kind = "organization"
)

// Kinds lists every Kind in a fixed order.
var Kinds = []Kind{KindModality, KindStimulation, KindCondition, KindTask, KindOrganization}

// facet describes one lookup table and its join table.
type facet struct {
	kind   Kind
	values func(Record) []string
	upsert func(ctx context.Context, q *sqlc.Queries, id pgtype.UUID, name string) error
	link   func(ctx context.Context, q *sqlc.Queries, datasetID, entityID pgtype.UUID) error
}

var facets = []facet{
	{
		kind:   KindModality,
		values: func(r Record) []string { return r.Modalities },
		upsert: func(ctx context.Context, q *sqlc.Queries, id pgtype.UUID, name string) error {
			return q.UpsertModality(ctx, sqlc.UpsertModalityParams{ID: id, Name: name})
		},
		link: func(ctx context.Context, q *sqlc.Queries, datasetID, entityID pgtype.UUID) error {
			return q.LinkDatasetModality(ctx, sqlc.LinkDatasetModalityParams{DatasetID: datasetID, ModalityID: entityID})
		},
	},
	{
		kind:   KindStimulation,
		values: func(r Record) []string { return r.Stimulation },
		upsert: func(ctx context.Context, q *sqlc.Queries, id pgtype.UUID, name string) error {
			return q.UpsertStimulation(ctx, sqlc.UpsertStimulationParams{ID: id, Name: name})
		},
		link: func(ctx context.Context, q *sqlc.Queries, datasetID, entityID pgtype.UUID) error {
			return q.LinkDatasetStimulation(ctx, sqlc.LinkDatasetStimulationParams{DatasetID: datasetID, StimulationID: entityID})
		},
	},
	{
		kind:   KindCondition,
		values: func(r Record) []string { return r.Conditions },
		upsert: func(ctx context.Context, q *sqlc.Queries, id pgtype.UUID, name string) error {
			return q.UpsertCondition(ctx, sqlc.UpsertConditionParams{ID: id, Name: name})
		},
		link: func(ctx context.Context, q *sqlc.Queries, datasetID, entityID pgtype.UUID) error {
			return q.LinkDatasetCondition(ctx, sqlc.LinkDatasetConditionParams{DatasetID: datasetID, ConditionID: entityID})
		},
	},
	{
		kind:   KindTask,
		values: func(r Record) []string { return r.Tasks },
		upsert: func(ctx context.Context, q *sqlc.Queries, id pgtype.UUID, name string) error {
			return q.UpsertTask(ctx, sqlc.UpsertTaskParams{ID: id, Name: name})
		},
		link: func(ctx context.Context, q *sqlc.Queries, datasetID, entityID pgtype.UUID) error {
			return q.LinkDatasetTask(ctx, sqlc.LinkDatasetTaskParams{DatasetID: datasetID, TaskID: entityID})
		},
	},
	{
		kind:   KindOrganization,
		values: func(r Record) []string { return r.Custodians },
		upsert: func(ctx context.Context, q *sqlc.Queries, id pgtype.UUID, name string) error {
			return q.UpsertOrganization(ctx, sqlc.UpsertOrganizationParams{ID: id, Name: name})
		},
		link: func(ctx context.Context, q *sqlc.Queries, datasetID, entityID pgtype.UUID) error {
			return q.LinkDatasetOrganization(ctx, sqlc.LinkDatasetOrganizationParams{DatasetID: datasetID, OrganizationID: entityID})
		},
	},
}

// Stats counts the distinct entities in the seeded catalog.
type Stats struct {
	Datasets int
	Entities map[Kind]int
}

func (s Stats) String() string {
	out := fmt.Sprintf("datasets=%d", s.Datasets)
	for _, k := range Kinds {
		out += fmt.Sprintf(" %s=%d", k, s.Entities[k])
	}
	return out
}

// TxBeginner is satisfied by *pgxpool.Pool, *pgx.Conn and pgx.Tx.
type TxBeginner interface {
	Begin(ctx context.Context) (pgx.Tx, error)
}

// Seed upserts a validated catalog in a single transaction. Concurrent calls
// (e.g. from several replicas) are serialized with an advisory lock.
// The schema must already be migrated.
func Seed(ctx context.Context, db TxBeginner, c *Catalog) (Stats, error) {
	if err := c.Validate(); err != nil {
		return Stats{}, err
	}

	stats := Stats{Datasets: len(c.Records), Entities: map[Kind]int{}}

	err := pgx.BeginFunc(ctx, db, func(tx pgx.Tx) error {
		q := sqlc.New(tx)

		if err := q.SeedLock(ctx); err != nil {
			return fmt.Errorf("acquiring seed lock: %w", err)
		}

		// Upsert each lookup entity once, even if many datasets reference it.
		seen := map[Kind]map[string]pgtype.UUID{}
		for _, f := range facets {
			seen[f.kind] = map[string]pgtype.UUID{}
		}

		for _, rec := range c.Records {
			datasetID, err := q.UpsertDataset(ctx, datasetParams(rec))
			if err != nil {
				return fmt.Errorf("upserting dataset %q: %w", rec.Slug, err)
			}

			for _, f := range facets {
				for _, name := range f.values(rec) {
					entityID, ok := seen[f.kind][name]
					if !ok {
						entityID = stableID(string(f.kind), name)
						if err := f.upsert(ctx, q, entityID, name); err != nil {
							return fmt.Errorf("upserting %s %q: %w", f.kind, name, err)
						}
						seen[f.kind][name] = entityID
					}

					if err := f.link(ctx, q, datasetID, entityID); err != nil {
						return fmt.Errorf("linking dataset %q to %s %q: %w", rec.Slug, f.kind, name, err)
					}
				}
			}
		}

		for kind, names := range seen {
			stats.Entities[kind] = len(names)
		}

		return nil
	})
	if err != nil {
		return Stats{}, fmt.Errorf("seeding catalog: %w", err)
	}

	return stats, nil
}

func datasetParams(rec Record) sqlc.UpsertDatasetParams {
	p := sqlc.UpsertDatasetParams{
		ID:    stableID("dataset", rec.Slug),
		Slug:  rec.Slug,
		Title: rec.Name,
	}

	if rec.Description != nil {
		p.Description = pgtype.Text{String: *rec.Description, Valid: true}
	}

	if rec.Participants != nil {
		p.Participants = pgtype.Int4{Int32: *rec.Participants, Valid: true}
	}

	// A missing age range is stored as NULL ("unknown"), not as an unbounded range.
	if rec.AgeRange != nil {
		p.AgeMin = pgtype.Int4{Int32: *rec.AgeRange.Min, Valid: true}
		p.AgeMax = pgtype.Int4{Int32: *rec.AgeRange.Max, Valid: true}
	}

	return p
}
