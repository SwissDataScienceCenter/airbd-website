-- name: CountConditionDatasets :many
-- Returns conditions associated with at least one dataset.
-- Counts only datasets matching the selected filters.
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::uuid[]
    ) AS f(dataset_id)
)
SELECT
    c.id,
    c.name,
    COUNT(DISTINCT fd.dataset_id) AS dataset_count
FROM conditions c
JOIN dataset_conditions dc
    ON dc.condition_id = c.id
LEFT JOIN filtered_datasets fd
    ON fd.dataset_id = dc.dataset_id
GROUP BY c.id
ORDER BY c.name ASC;

-- name: CountModalityDatasets :many
-- Returns modalities associated with at least one dataset.
-- Counts only datasets matching the selected filters.
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::uuid[]
    ) AS f(dataset_id)
)
SELECT
    m.id,
    m.name,
    COUNT(DISTINCT fd.dataset_id) AS dataset_count
FROM modalities m
JOIN dataset_modalities dm
    ON dm.modality_id = m.id
LEFT JOIN filtered_datasets fd
    ON fd.dataset_id = dm.dataset_id
GROUP BY m.id
ORDER BY m.name ASC;

-- name: CountStimulationDatasets :many
-- Returns stimulations associated with at least one dataset.
-- Counts only datasets matching the selected filters.
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::uuid[]
    ) AS f(dataset_id)
)
SELECT
    s.id,
    s.name,
    COUNT(DISTINCT fd.dataset_id) AS dataset_count
FROM stimulations s
JOIN dataset_stimulations ds
    ON ds.stimulation_id = s.id
LEFT JOIN filtered_datasets fd
    ON fd.dataset_id = ds.dataset_id
GROUP BY s.id
ORDER BY s.name ASC;

-- name: CountTaskDatasets :many
-- Returns tasks associated with at least one dataset.
-- Counts only datasets matching the selected filters.
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::uuid[]
    ) AS f(dataset_id)
)
SELECT
    t.id,
    t.name,
    COUNT(DISTINCT fd.dataset_id) AS dataset_count
FROM tasks t
JOIN dataset_tasks dt
    ON dt.task_id = t.id
LEFT JOIN filtered_datasets fd
    ON fd.dataset_id = dt.dataset_id
GROUP BY t.id
ORDER BY t.name ASC;

-- name: GetAgeRangeDatasets :many
-- Returns all age groups, including those with zero matching datasets.
-- Counts only datasets matching the selected filters.
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::uuid[]
    ) AS f(dataset_id)
)
SELECT
    g.id,
    g.name,
    g.age_range,
    COUNT(DISTINCT fd.dataset_id) AS dataset_count
FROM age_groups g
LEFT JOIN datasets d
    ON d.age_range && g.age_range
LEFT JOIN filtered_datasets fd
    ON fd.dataset_id = d.id
GROUP BY g.id, g.name, g.age_range
ORDER BY lower(g.age_range);

