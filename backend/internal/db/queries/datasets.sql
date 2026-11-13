-- name: GetDataset :one
SELECT
    datasets.*
FROM datasets
WHERE id = $1;

-- name: GetDatasetModalities :many
SELECT modality.id, modality.name
FROM modalities AS modality
JOIN dataset_modalities AS dm ON dm.modality_id = modality.id
WHERE dm.dataset_id = $1
ORDER BY modality.name;

-- name: GetDatasetsModalities :many
SELECT
    dm.dataset_id,
    m.id,
    m.name
FROM dataset_modalities dm
JOIN modalities m ON m.id = dm.modality_id
WHERE dm.dataset_id = ANY(sqlc.arg(dataset_ids)::uuid[])
ORDER BY m.name;

-- name: GetDatasetConditions :many
SELECT condition.id, condition.name
FROM conditions AS condition
JOIN dataset_conditions AS dc ON dc.condition_id = condition.id
WHERE dc.dataset_id = $1
ORDER BY condition.name;

-- name: GetDatasetsConditions :many
SELECT
    dc.dataset_id,
    c.id,
    c.name
FROM dataset_conditions dc
JOIN conditions c ON c.id = dc.condition_id
WHERE dc.dataset_id = ANY(sqlc.arg(dataset_ids)::uuid[])
ORDER BY c.name;

-- name: GetDatasetTasks :many
SELECT task.id, task.name
FROM tasks AS task
JOIN dataset_tasks AS dt ON dt.task_id = task.id
WHERE dt.dataset_id = $1
ORDER BY task.name;

-- name: GetDatasetsTasks :many
SELECT
    dt.dataset_id,
    t.id,
    t.name
FROM dataset_tasks dt
JOIN tasks t ON t.id = dt.task_id
WHERE dt.dataset_id = ANY(sqlc.arg(dataset_ids)::uuid[])
ORDER BY t.name;

-- name: GetDatasetStimulations :many
SELECT stimulation.id, stimulation.name
FROM stimulations AS stimulation
JOIN dataset_stimulations AS ds ON ds.stimulation_id = stimulation.id
WHERE ds.dataset_id = $1
ORDER BY stimulation.name;

-- name: GetDatasetsStimulations :many
SELECT
    ds.dataset_id,
    s.id,
    s.name
FROM dataset_stimulations ds
JOIN stimulations s ON s.id = ds.stimulation_id
WHERE ds.dataset_id = ANY(sqlc.arg(dataset_ids)::uuid[])
ORDER BY s.name;

-- name: GetDatasetOrganizations :many
SELECT organization.id, organization.name
FROM organizations AS organization
JOIN dataset_organizations AS dorg ON dorg.organization_id = organization.id
WHERE dorg.dataset_id = $1
ORDER BY organization.name;

-- name: GetDatasetsOrganizations :many
SELECT
    dg.dataset_id,
    g.id,
    g.name
FROM dataset_organizations dg
JOIN organizations g ON g.id = dg.organization_id
WHERE dg.dataset_id = ANY(sqlc.arg(dataset_ids)::uuid[])
ORDER BY g.name;

-- name: FilterDatasets :many
SELECT
    id,
    slug,
    title,
    participants,
    age_range,
    updated_at
FROM datasets
WHERE
    -- All requested modalities must be present.
    -- (There must not exist a requested modality that the dataset does not have.)
    NOT EXISTS (
        SELECT 1
        FROM unnest(sqlc.arg(modalities)::uuid[]) AS requested(id)
        WHERE NOT EXISTS (
            SELECT 1
            FROM dataset_modalities AS dm
            WHERE dm.dataset_id = datasets.id
              AND dm.modality_id = requested.id
        )
    )
    -- All requested conditions must be present.
    AND NOT EXISTS (
        SELECT 1
        FROM unnest(sqlc.arg(conditions)::uuid[]) AS requested(id)
        WHERE NOT EXISTS (
            SELECT 1
            FROM dataset_conditions AS dc
            WHERE dc.dataset_id = datasets.id
              AND dc.condition_id = requested.id
        )
    )
    -- All requested tasks must be present.
    AND NOT EXISTS (
        SELECT 1
        FROM unnest(sqlc.arg(tasks)::uuid[]) AS requested(id)
        WHERE NOT EXISTS (
            SELECT 1
            FROM dataset_tasks AS dt
            WHERE dt.dataset_id = datasets.id
              AND dt.task_id = requested.id
        )
    )
    -- All requested stimulations must be present.
    AND NOT EXISTS (
        SELECT 1
        FROM unnest(sqlc.arg(stimulations)::uuid[]) AS requested(id)
        WHERE NOT EXISTS (
            SELECT 1
            FROM dataset_stimulations AS ds
            WHERE ds.dataset_id = datasets.id
              AND ds.stimulation_id = requested.id
        )
    )
    -- All requested organizations must be present.
    AND NOT EXISTS (
        SELECT 1
        FROM unnest(sqlc.arg(organizations)::uuid[]) AS requested(id)
        WHERE NOT EXISTS (
            SELECT 1
            FROM dataset_organizations AS dorg
            WHERE dorg.dataset_id = datasets.id
              AND dorg.organization_id = requested.id
        )
    )
ORDER BY datasets.title;