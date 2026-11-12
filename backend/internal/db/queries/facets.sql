-- name: CountConditionDatasets :many
SELECT condition.id AS id,
       condition.name AS name,
       COUNT(DISTINCT dataset_conditions.dataset_id) AS dataset_count
FROM dataset_conditions
JOIN conditions AS condition ON dataset_conditions.condition_id = condition.id
GROUP BY condition.id
ORDER BY condition.name ASC;

-- name: CountModalityDatasets :many
SELECT modality.id AS id,
       modality.name AS name,
       COUNT(DISTINCT dataset_modalities.dataset_id) AS dataset_count
FROM dataset_modalities
JOIN modalities AS modality ON dataset_modalities.modality_id = modality.id
GROUP BY modality.id
ORDER BY modality.name ASC;

-- name: CountOrganizationDatasets :many
SELECT organization.id AS id,
       organization.name AS name,
       COUNT(DISTINCT dataset_organizations.dataset_id) AS dataset_count
FROM dataset_organizations
JOIN organizations AS organization ON dataset_organizations.organization_id = organization.id
GROUP BY organization.id
ORDER BY organization.name ASC;

-- name: CountStimulationDatasets :many
SELECT stimulation.id AS id,
       stimulation.name AS name,
       COUNT(DISTINCT dataset_stimulations.dataset_id) AS dataset_count
FROM dataset_stimulations
JOIN stimulations AS stimulation ON dataset_stimulations.stimulation_id = stimulation.id
GROUP BY stimulation.id
ORDER BY stimulation.name ASC;

-- name: CountTaskDatasets :many
SELECT task.id AS id,
       task.name AS name,
       COUNT(DISTINCT dataset_tasks.dataset_id) AS dataset_count
FROM dataset_tasks
JOIN tasks AS task ON dataset_tasks.task_id = task.id
GROUP BY task.id
ORDER BY task.name ASC;

