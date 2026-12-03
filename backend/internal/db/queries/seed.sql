-- Upserts used by the catalog seed (internal/seed). Datasets and lookup
-- entities get deterministic (UUIDv5) ids so re-seeding the same catalog updates
-- rows instead of adding them. Link rows are deduplicated by their unique
-- (dataset_id, <entity>_id) index, so their id is left to the column default.

-- name: SeedLock :exec
-- Serializes concurrent seeds (e.g. several backend replicas starting at once).
-- Released automatically when the transaction ends.
SELECT pg_advisory_xact_lock(hashtext('airbd.catalog.seed'));

-- name: UpsertDataset :one
-- Matched on slug; an existing dataset keeps its id.
INSERT INTO datasets (id, slug, title, description, age_range, participants)
VALUES (
    sqlc.arg(id),
    sqlc.arg(slug),
    sqlc.arg(title),
    sqlc.narg(description),
    CASE
        WHEN sqlc.narg(age_min)::integer IS NULL THEN NULL
        ELSE int4range(sqlc.narg(age_min)::integer, sqlc.narg(age_max)::integer, '[]')
    END,
    sqlc.narg(participants)
)
ON CONFLICT (slug) DO UPDATE SET
    title = EXCLUDED.title,
    description = EXCLUDED.description,
    age_range = EXCLUDED.age_range,
    participants = EXCLUDED.participants,
    updated_at = NOW()
RETURNING id;

-- name: UpsertModality :exec
INSERT INTO modalities (id, name) VALUES ($1, $2)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- name: UpsertStimulation :exec
INSERT INTO stimulations (id, name) VALUES ($1, $2)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- name: UpsertCondition :exec
INSERT INTO conditions (id, name) VALUES ($1, $2)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- name: UpsertTask :exec
INSERT INTO tasks (id, name) VALUES ($1, $2)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- name: UpsertOrganization :exec
INSERT INTO organizations (id, name) VALUES ($1, $2)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- name: LinkDatasetModality :exec
INSERT INTO dataset_modalities (dataset_id, modality_id) VALUES ($1, $2)
ON CONFLICT (dataset_id, modality_id) DO NOTHING;

-- name: LinkDatasetStimulation :exec
INSERT INTO dataset_stimulations (dataset_id, stimulation_id) VALUES ($1, $2)
ON CONFLICT (dataset_id, stimulation_id) DO NOTHING;

-- name: LinkDatasetCondition :exec
INSERT INTO dataset_conditions (dataset_id, condition_id) VALUES ($1, $2)
ON CONFLICT (dataset_id, condition_id) DO NOTHING;

-- name: LinkDatasetTask :exec
INSERT INTO dataset_tasks (dataset_id, task_id) VALUES ($1, $2)
ON CONFLICT (dataset_id, task_id) DO NOTHING;

-- name: LinkDatasetOrganization :exec
INSERT INTO dataset_organizations (dataset_id, organization_id) VALUES ($1, $2)
ON CONFLICT (dataset_id, organization_id) DO NOTHING;
