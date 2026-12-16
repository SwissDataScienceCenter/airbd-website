-- name: CountConditionDatasets :many
-- Returns conditions and their available and additional dataset counts.
-- Other facet filters are applied, but the condition filter is excluded.
-- Available count: How many datasets match the other facets and have this item?
-- Additional count: How many new datasets would be added to the current results
-- if this item were selected?
WITH eligible_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        sqlc.arg(modalities)::uuid[],
        ARRAY[]::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::uuid[]
    ) AS f(dataset_id)
)
SELECT
    c.id,
    c.name,
    COUNT(DISTINCT ed.dataset_id) AS available_count,
    COUNT(DISTINCT ed.dataset_id) FILTER (
        WHERE cardinality(sqlc.arg(conditions)::uuid[]) > 0
        AND NOT EXISTS (
            SELECT 1
            FROM dataset_conditions selected
            WHERE selected.dataset_id = ed.dataset_id
              AND selected.condition_id = ANY(sqlc.arg(conditions)::uuid[])
        )
    ) AS additional_count
FROM conditions c
JOIN dataset_conditions dc
    ON dc.condition_id = c.id
LEFT JOIN eligible_datasets ed
    ON ed.dataset_id = dc.dataset_id
GROUP BY c.id
ORDER BY c.name ASC;


-- name: CountModalityDatasets :many
-- Returns modalities and their available and additional dataset counts.
-- Counts only datasets matching the selected filters.
WITH eligible_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        ARRAY[]::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::uuid[]
    ) AS f(dataset_id)
)
SELECT
    m.id,
    m.name,
    COUNT(DISTINCT ed.dataset_id) AS available_count,
    COUNT(DISTINCT ed.dataset_id) FILTER (
        WHERE cardinality(sqlc.arg(modalities)::uuid[]) > 0
        AND NOT EXISTS (
            SELECT 1
            FROM dataset_modalities selected
            WHERE selected.dataset_id = ed.dataset_id
              AND selected.modality_id = ANY(sqlc.arg(modalities)::uuid[])
        )
    ) AS additional_count
FROM modalities m
JOIN dataset_modalities dm
    ON dm.modality_id = m.id
LEFT JOIN eligible_datasets ed
    ON ed.dataset_id = dm.dataset_id
GROUP BY m.id
ORDER BY m.name ASC;

-- name: CountStimulationDatasets :many
-- Returns stimulations and their available and additional dataset counts.
-- Counts only datasets matching the selected filters.
WITH eligible_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        ARRAY[]::uuid[],
        sqlc.arg(age_ranges)::uuid[]
    ) AS f(dataset_id)
)
SELECT
    s.id,
    s.name,
    COUNT(DISTINCT ed.dataset_id) AS available_count,
    COUNT(DISTINCT ed.dataset_id) FILTER (
        WHERE cardinality(sqlc.arg(stimulations)::uuid[]) > 0
        AND NOT EXISTS (
            SELECT 1
            FROM dataset_stimulations selected
            WHERE selected.dataset_id = ed.dataset_id
              AND selected.stimulation_id = ANY(sqlc.arg(stimulations)::uuid[])
        )
    ) AS additional_count
FROM stimulations s
JOIN dataset_stimulations ds
    ON ds.stimulation_id = s.id
LEFT JOIN eligible_datasets ed
    ON ed.dataset_id = ds.dataset_id
GROUP BY s.id
ORDER BY s.name ASC;

-- name: CountTaskDatasets :many
-- Returns tasks and their available and additional dataset counts.
-- Counts only datasets matching the selected filters.
WITH eligible_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        ARRAY[]::uuid[],
        sqlc.arg(stimulations)::uuid[],
        sqlc.arg(age_ranges)::uuid[]
    ) AS f(dataset_id)
)
SELECT
    t.id,
    t.name,
    COUNT(DISTINCT ed.dataset_id) AS available_count,
    COUNT(DISTINCT ed.dataset_id) FILTER (
        WHERE cardinality(sqlc.arg(tasks)::uuid[]) > 0
        AND NOT EXISTS (
            SELECT 1
            FROM dataset_tasks selected
            WHERE selected.dataset_id = ed.dataset_id
              AND selected.task_id = ANY(sqlc.arg(tasks)::uuid[])
        )
    ) AS additional_count
FROM tasks t
JOIN dataset_tasks dt
    ON dt.task_id = t.id
LEFT JOIN eligible_datasets ed
    ON ed.dataset_id = dt.dataset_id
GROUP BY t.id
ORDER BY t.name ASC;

-- name: GetAgeRangeDatasets :many
-- Returns all age groups, including those with zero matching datasets.
-- Other facet filters are applied, but the age-group filter is excluded.
WITH eligible_datasets AS (
    SELECT f.dataset_id
    FROM filtered_dataset_ids_by_age_group(
        sqlc.arg(modalities)::uuid[],
        sqlc.arg(conditions)::uuid[],
        sqlc.arg(tasks)::uuid[],
        sqlc.arg(stimulations)::uuid[],
        ARRAY[]::uuid[]
    ) AS f(dataset_id)
)
SELECT
    g.id,
    g.name,
    g.age_range,
    COUNT(DISTINCT ed.dataset_id) AS available_count,
    COUNT(DISTINCT ed.dataset_id) FILTER (
        WHERE cardinality(sqlc.arg(age_ranges)::uuid[]) > 0
        AND NOT EXISTS (
            SELECT 1
            FROM age_groups selected
            WHERE selected.id = ANY(sqlc.arg(age_ranges)::uuid[])
              AND d.age_range && selected.age_range
        )
    ) AS additional_count
FROM age_groups g
LEFT JOIN datasets d
    ON d.age_range && g.age_range
LEFT JOIN eligible_datasets ed
    ON ed.dataset_id = d.id
GROUP BY g.id
ORDER BY lower(g.age_range);

