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
