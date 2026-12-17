
-- +goose Up

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Datasets
CREATE TABLE datasets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bids_version VARCHAR(16),
    type VARCHAR(255),
    slug VARCHAR(255) NOT NULL UNIQUE
        CHECK (slug ~ '^[a-z][a-z0-9-]*$'),
    title VARCHAR(255) NOT NULL CHECK (btrim(title) <> ''),
    description TEXT,
    -- A non-empty range with finite bounds and a non-negative lower bound.
    age_range INT4RANGE NOT NULL CHECK (
        NOT isempty(age_range)
        AND NOT lower_inf(age_range)
        AND NOT upper_inf(age_range)
        AND lower(age_range) >= 0
    ),
    participants INTEGER CHECK (participants IS NULL OR participants > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_datasets_slug
    ON datasets (slug);

-- Modalities
CREATE TABLE modalities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL CHECK (btrim(name) <> '')
);

CREATE TABLE dataset_modalities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
    modality_id UUID NOT NULL REFERENCES modalities(id)
);

CREATE UNIQUE INDEX idx_dataset_modalities_unique
    ON dataset_modalities (dataset_id, modality_id);

-- Stimulations
CREATE TABLE stimulations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL CHECK (btrim(name) <> '')
);

CREATE TABLE dataset_stimulations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
    stimulation_id UUID NOT NULL REFERENCES stimulations(id)
);

CREATE UNIQUE INDEX idx_dataset_stimulations_unique
    ON dataset_stimulations (dataset_id, stimulation_id);

-- Conditions
CREATE TABLE conditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL CHECK (btrim(name) <> '')
);

CREATE TABLE dataset_conditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
    condition_id UUID NOT NULL REFERENCES conditions(id)
);

CREATE UNIQUE INDEX idx_dataset_conditions_unique
    ON dataset_conditions (dataset_id, condition_id);

-- Tasks
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL CHECK (btrim(name) <> '')
);

CREATE TABLE dataset_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
    task_id UUID NOT NULL REFERENCES tasks(id)
);

CREATE UNIQUE INDEX idx_dataset_tasks_unique
    ON dataset_tasks (dataset_id, task_id);

-- Organizations
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL CHECK (btrim(name) <> '')
);

CREATE TABLE dataset_organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
    organization_id UUID NOT NULL REFERENCES organizations(id)
);

CREATE UNIQUE INDEX idx_dataset_organizations_unique
    ON dataset_organizations (dataset_id, organization_id);

-- Age groups for faceting
CREATE TABLE age_groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE CHECK (btrim(name) <> ''),
    age_range INT4RANGE NOT NULL,
    -- Groups must not overlap, so every age falls into at most one group.
    EXCLUDE USING gist (age_range WITH &&)
);

INSERT INTO age_groups (name, age_range) VALUES
    ('Child (0-17)', '[0,18)'),
    ('Adult (18-64)', '[18,65)'),
    ('Senior (65+)', '[65,)');

-- Filter datasets by facets uuids, age groups by ranges
-- A dataset must match at least one selected item within each facet (OR).
-- Unselected facets are ignored, and all selected facets must match (AND).
-- Age groups are matched by overlap between the dataset's age range and
-- at least one of the selected age-group ranges.
-- +goose StatementBegin
CREATE OR REPLACE FUNCTION filtered_dataset_ids(
    p_modalities uuid[],
    p_conditions uuid[],
    p_tasks uuid[],
    p_stimulations uuid[],
    p_age_ranges int4range[]
)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
AS $$
    SELECT d.id
    FROM datasets d
    WHERE
        (
            COALESCE(cardinality(p_modalities), 0) = 0
            OR EXISTS (
                SELECT 1
                FROM dataset_modalities dm
                WHERE dm.dataset_id = d.id
                  AND dm.modality_id = ANY(p_modalities)
            )
        )
        AND (
            COALESCE(cardinality(p_conditions), 0) = 0
            OR EXISTS (
                SELECT 1
                FROM dataset_conditions dc
                WHERE dc.dataset_id = d.id
                  AND dc.condition_id = ANY(p_conditions)
            )
        )
        AND (
            COALESCE(cardinality(p_tasks), 0) = 0
            OR EXISTS (
                SELECT 1
                FROM dataset_tasks dt
                WHERE dt.dataset_id = d.id
                  AND dt.task_id = ANY(p_tasks)
            )
        )
        AND (
            COALESCE(cardinality(p_stimulations), 0) = 0
            OR EXISTS (
                SELECT 1
                FROM dataset_stimulations ds
                WHERE ds.dataset_id = d.id
                  AND ds.stimulation_id = ANY(p_stimulations)
            )
        )
        AND (
            COALESCE(cardinality(p_age_ranges), 0) = 0
            OR EXISTS (
                SELECT 1
                FROM unnest(p_age_ranges) AS requested(age_range)
                WHERE d.age_range && requested.age_range
            )
        );
$$;
-- +goose StatementEnd

-- Filter datasets by facets uuids
-- +goose StatementBegin
CREATE OR REPLACE FUNCTION filtered_dataset_ids_by_age_group(
    p_modalities uuid[],
    p_conditions uuid[],
    p_tasks uuid[],
    p_stimulations uuid[],
    p_age_group_ids uuid[]
)
RETURNS SETOF uuid
LANGUAGE sql
STABLE
AS $$
    SELECT *
    FROM filtered_dataset_ids(
        p_modalities,
        p_conditions,
        p_tasks,
        p_stimulations,
        ARRAY(
            SELECT ag.age_range
            FROM age_groups ag
            WHERE ag.id = ANY(p_age_group_ids)
        )
    )
    WHERE COALESCE(cardinality(p_age_group_ids), 0) = 0
       OR EXISTS (
            SELECT 1
            FROM age_groups ag
            WHERE ag.id = ANY(p_age_group_ids)
       );
$$;
-- +goose StatementEnd

-- +goose Down

DROP FUNCTION IF EXISTS filtered_dataset_ids_by_age_group(uuid[], uuid[], uuid[], uuid[], uuid[]);
DROP FUNCTION IF EXISTS filtered_dataset_ids(uuid[], uuid[], uuid[], uuid[], int4range[]);

DROP TABLE IF EXISTS dataset_organizations;
DROP TABLE IF EXISTS dataset_tasks;
DROP TABLE IF EXISTS dataset_conditions;
DROP TABLE IF EXISTS dataset_stimulations;
DROP TABLE IF EXISTS dataset_modalities;

DROP TABLE IF EXISTS age_groups;
DROP TABLE IF EXISTS organizations;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS conditions;
DROP TABLE IF EXISTS stimulations;
DROP TABLE IF EXISTS modalities;
DROP TABLE IF EXISTS datasets;
