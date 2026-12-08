-- name: GetDataset :one
SELECT
    d.id,
    d.slug,
    d.title,
    d.description,
    d.participants,
    d.age_range,
    d.updated_at,

    ARRAY(
        SELECT m.name
        FROM dataset_modalities dm
        JOIN modalities m ON m.id = dm.modality_id
        WHERE dm.dataset_id = d.id
        ORDER BY m.name
    )::text[] AS modalities,

    ARRAY(
        SELECT c.name
        FROM dataset_conditions dc
        JOIN conditions c ON c.id = dc.condition_id
        WHERE dc.dataset_id = d.id
        ORDER BY c.name
    )::text[] AS conditions,

    ARRAY(
        SELECT t.name
        FROM dataset_tasks dt
        JOIN tasks t ON t.id = dt.task_id
        WHERE dt.dataset_id = d.id
        ORDER BY t.name
    )::text[] AS tasks,

    ARRAY(
        SELECT s.name
        FROM dataset_stimulations ds
        JOIN stimulations s ON s.id = ds.stimulation_id
        WHERE ds.dataset_id = d.id
        ORDER BY s.name
    )::text[] AS stimulations,

    ARRAY(
        SELECT o.name
        FROM dataset_organizations dorg
        JOIN organizations o ON o.id = dorg.organization_id
        WHERE dorg.dataset_id = d.id
        ORDER BY o.name
    )::text[] AS organizations

FROM datasets d
WHERE d.id = sqlc.arg(id)::uuid;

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
    d.id,
    d.slug,
    d.title,
    d.participants,
    d.age_range,
    d.updated_at,

    ARRAY(
        SELECT m.name
        FROM dataset_modalities dm
        JOIN modalities m ON m.id = dm.modality_id
        WHERE dm.dataset_id = d.id
        ORDER BY m.name
    )::text[] AS modalities,

    ARRAY(
        SELECT c.name
        FROM dataset_conditions dc
        JOIN conditions c ON c.id = dc.condition_id
        WHERE dc.dataset_id = d.id
        ORDER BY c.name
    )::text[] AS conditions,

    ARRAY(
        SELECT t.name
        FROM dataset_tasks dt
        JOIN tasks t ON t.id = dt.task_id
        WHERE dt.dataset_id = d.id
        ORDER BY t.name
    )::text[] AS tasks,

    ARRAY(
        SELECT s.name
        FROM dataset_stimulations ds
        JOIN stimulations s ON s.id = ds.stimulation_id
        WHERE ds.dataset_id = d.id
        ORDER BY s.name
    )::text[] AS stimulations,

    ARRAY(
        SELECT o.name
        FROM dataset_organizations dorg
        JOIN organizations o ON o.id = dorg.organization_id
        WHERE dorg.dataset_id = d.id
        ORDER BY o.name
    )::text[] AS organizations

FROM datasets d
JOIN filtered_datasets fd ON fd.dataset_id = d.id
ORDER BY d.title;
