-- name: GetDataset :one
SELECT
    id,
    slug,
    title,
    description,
    participants,
    age_range,
    updated_at
FROM datasets
WHERE id = $1;

-- name: GetDatasetModalities :many
SELECT modality.id, modality.name
FROM modalities AS modality
JOIN dataset_modalities AS dm ON dm.modality_id = modality.id
WHERE dm.dataset_id = $1
ORDER BY modality.name;

-- name: GetDatasetConditions :many
SELECT condition.id, condition.name
FROM conditions AS condition
JOIN dataset_conditions AS dc ON dc.condition_id = condition.id
WHERE dc.dataset_id = $1
ORDER BY condition.name;

-- name: GetDatasetTasks :many
SELECT task.id, task.name
FROM tasks AS task
JOIN dataset_tasks AS dt ON dt.task_id = task.id
WHERE dt.dataset_id = $1
ORDER BY task.name;

-- name: GetDatasetStimulations :many
SELECT stimulation.id, stimulation.name
FROM stimulations AS stimulation
JOIN dataset_stimulations AS ds ON ds.stimulation_id = stimulation.id
WHERE ds.dataset_id = $1
ORDER BY stimulation.name;

-- name: GetDatasetOrganizations :many
SELECT organization.id, organization.name
FROM organizations AS organization
JOIN dataset_organizations AS dorg ON dorg.organization_id = organization.id
WHERE dorg.dataset_id = $1
ORDER BY organization.name;