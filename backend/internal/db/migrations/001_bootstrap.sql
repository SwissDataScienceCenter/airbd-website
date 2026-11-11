-- +goose Up

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Datasets
CREATE TABLE datasets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    age_range INT4RANGE,
    participants INT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE UNIQUE INDEX idx_datasets_slug
    ON datasets (slug);


-- Modalities
CREATE TABLE modalities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL
);


-- Dataset modalities
CREATE TABLE dataset_modalities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id),
    modality_id UUID NOT NULL REFERENCES modalities(id)
);

CREATE UNIQUE INDEX idx_dataset_modalities_unique
    ON dataset_modalities (dataset_id, modality_id);


-- Conditions
CREATE TABLE conditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL
);


-- Dataset conditions
CREATE TABLE dataset_conditions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id),
    condition_id UUID NOT NULL REFERENCES conditions(id)
);

CREATE UNIQUE INDEX idx_dataset_conditions_unique
    ON dataset_conditions (dataset_id, condition_id);


-- Tasks
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL
);


-- Dataset tasks
CREATE TABLE dataset_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id),
    task_id UUID NOT NULL REFERENCES tasks(id)
);

CREATE UNIQUE INDEX idx_dataset_tasks_unique
    ON dataset_tasks (dataset_id, task_id);


-- Organizations
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL
);


-- Dataset organizations
CREATE TABLE dataset_organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id),
    organization_id UUID NOT NULL REFERENCES organizations(id)
);

CREATE UNIQUE INDEX idx_dataset_organizations_unique
    ON dataset_organizations (dataset_id, organization_id);


-- +goose Down

DROP TABLE IF EXISTS dataset_organizations;
DROP TABLE IF EXISTS dataset_tasks;
DROP TABLE IF EXISTS dataset_conditions;
DROP TABLE IF EXISTS dataset_modalities;

DROP TABLE IF EXISTS organizations;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS conditions;
DROP TABLE IF EXISTS modalities;

DROP TABLE IF EXISTS datasets;

-- Note: pgcrypto is intentionally not dropped because it
-- may be used by other parts of the database.

