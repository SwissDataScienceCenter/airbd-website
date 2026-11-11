
-- +goose Up

-- ============================================================
-- ENUMS
-- ============================================================

CREATE TYPE gender_type AS ENUM (
    'female',
    'male',
    'undisclosed'
);

-- ============================================================
-- ORGANISATIONS
-- ============================================================

CREATE TABLE organisations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- USERS
-- ============================================================

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE,
    username TEXT UNIQUE,
    display_name TEXT,
    organisation_id UUID NOT NULL REFERENCES organisations(id),
    role VARCHAR(32) NOT NULL DEFAULT 'user',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,

    CONSTRAINT users_role_check
        CHECK (role IN ('admin', 'user'))
);

CREATE INDEX idx_users_organisation
    ON users(organisation_id);

-- ============================================================
-- DATASETS
-- ============================================================

CREATE TABLE datasets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slug VARCHAR(255) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX idx_datasets_owner
    ON datasets(owner_id);

-- ============================================================
-- PARTICIPANTS
-- ============================================================

CREATE TABLE participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL REFERENCES datasets(id) ON DELETE CASCADE,
    label VARCHAR(255) NOT NULL,
    age_range INT4RANGE,
    gender gender_type,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT participants_age_range_check
        CHECK (
            age_range IS NULL
            OR (
                NOT isempty(age_range)
                AND (lower_inf(age_range) OR lower(age_range) >= 0)
                AND (upper_inf(age_range) OR upper(age_range) >= 0)
            )
        ),

    CONSTRAINT participants_dataset_label_unique
        UNIQUE (dataset_id, label),

    CONSTRAINT participants_id_dataset_unique
        UNIQUE (id, dataset_id)
);

CREATE INDEX idx_participants_dataset
    ON participants(dataset_id);

-- ============================================================
-- MODALITIES
-- ============================================================

-- Global modality catalogue.
CREATE TABLE modalities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    name VARCHAR(255) NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

-- Actual modality data available for each participant.
CREATE TABLE dataset_participant_modalities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dataset_id UUID NOT NULL,
    participant_id UUID NOT NULL,
    modality_id UUID NOT NULL REFERENCES modalities(id),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT participant_modality_dataset_fk
        FOREIGN KEY (participant_id, dataset_id)
        REFERENCES participants(id, dataset_id)
        ON DELETE CASCADE,

    CONSTRAINT participant_modality_unique
        UNIQUE (participant_id, modality_id)
);

CREATE INDEX idx_participant_modalities_dataset
    ON dataset_participant_modalities(dataset_id);

CREATE INDEX idx_participant_modalities_modality
    ON dataset_participant_modalities(modality_id);


-- +goose Down

DROP TABLE IF EXISTS dataset_participant_modalities;
DROP TABLE IF EXISTS modalities;
DROP TABLE IF EXISTS participants;
DROP TABLE IF EXISTS datasets;
DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS organisations;

DROP TYPE IF EXISTS gender_type;

