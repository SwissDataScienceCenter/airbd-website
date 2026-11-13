-- name: CountConditionDatasets :many
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::int4range[]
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
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::int4range[]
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
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::int4range[]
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
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::int4range[]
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
WITH filtered_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::int4range[]
    ) AS f(dataset_id)
),
requested_age_ranges AS (
    SELECT requested.age_range
    FROM unnest(sqlc.arg(age_ranges)::int4range[]) AS requested(age_range)
)
SELECT
    lower(r.age_range)::int4 AS age_group_min,
    COUNT(DISTINCT fd.dataset_id) AS dataset_count
FROM requested_age_ranges r
LEFT JOIN datasets d
    ON d.age_range && r.age_range
LEFT JOIN filtered_datasets fd
    ON fd.dataset_id = d.id
GROUP BY r.age_range
ORDER BY lower(r.age_range);

