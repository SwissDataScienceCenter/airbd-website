#!/usr/bin/env python3

import argparse
import os
import uuid
from urllib.parse import quote

import psycopg


NAMESPACE = uuid.UUID("d2c6b9c0-9f3e-4d81-a832-5d8b1e8c1234")


def stable_id(kind: str, key: str) -> uuid.UUID:
    """Generate a deterministic UUID for an entity."""
    return uuid.uuid5(NAMESPACE, f"{kind}:{key}")


# ---------------------------------------------------------------------
# Seed definitions
# ---------------------------------------------------------------------

MODALITIES = [
    "Magnetic Resonance Imaging",
    "Electroencephalography",
    "Magnetoencephalography",
    "Positron Emission Tomography",
    "Computed Tomography",
    "Electronic Health Records",
    "Functional MRI",
    "Diffusion MRI",
    "Structural MRI",
    "Eye Tracking",
    "Motion Capture",
    "Genomics",
]

CONDITIONS = [
    "Healthy Control",
    "Alzheimer's Disease",
    "Parkinson's Disease",
    "Epilepsy",
    "Multiple Sclerosis",
    "Stroke",
    "Depression",
    "Schizophrenia",
    "Autism Spectrum Disorder",
    "Mild Cognitive Impairment",
    "Traumatic Brain Injury",
    "Anxiety Disorder",
]

TASKS = [
    "Resting State",
    "Motor Task",
    "Working Memory",
    "Visual Stimulation",
    "Auditory Stimulation",
    "Oddball Task",
    "Go / No-Go",
    "N-Back",
    "Flanker Task",
    "Language Processing",
    "Emotional Processing",
    "Sleep Monitoring",
]

ORGANIZATIONS = [
    "Swiss Neuroinformatics Institute",
    "University Hospital Zurich",
    "Geneva Biomedical Research Center",
    "University of Zurich",
    "ETH Zurich",
    "Lausanne University Hospital",
    "University of Basel",
    "University of Bern",
]


DATASETS = [
    {
        "slug": "healthy-brain-mri",
        "title": "Healthy Brain MRI",
        "description": "Synthetic dataset of healthy brain MRI scans.",
        "age_range": (18, 80),
        "participants": 50,
        "modalities": [
            "Magnetic Resonance Imaging",
            "Structural MRI",
            "Functional MRI",
        ],
        "conditions": ["Healthy Control"],
        "tasks": ["Resting State"],
        "organizations": [
            "University Hospital Zurich",
            "Swiss Neuroinformatics Institute",
        ],
    },
    {
        "slug": "epilepsy-eeg",
        "title": "Epilepsy EEG Study",
        "description": "Synthetic EEG recordings for epilepsy research.",
        "age_range": (18, 75),
        "participants": 80,
        "modalities": [
            "Electroencephalography",
            "Magnetic Resonance Imaging",
        ],
        "conditions": ["Epilepsy"],
        "tasks": [
            "Resting State",
            "Oddball Task",
            "Sleep Monitoring",
        ],
        "organizations": [
            "University Hospital Zurich",
            "Geneva Biomedical Research Center",
        ],
    },
    {
        "slug": "neurodegeneration",
        "title": "Neurodegeneration Study",
        "description": "Synthetic multimodal neurodegeneration dataset.",
        "age_range": (45, 90),
        "participants": 100,
        "modalities": [
            "Magnetic Resonance Imaging",
            "Positron Emission Tomography",
            "Electroencephalography",
        ],
        "conditions": [
            "Alzheimer's Disease",
            "Parkinson's Disease",
            "Mild Cognitive Impairment",
        ],
        "tasks": [
            "Resting State",
            "Working Memory",
            "Motor Task",
        ],
        "organizations": [
            "University Hospital Zurich",
            "ETH Zurich",
            "University of Basel",
        ],
    },
    {
        "slug": "cognitive-development",
        "title": "Cognitive Development Study",
        "description": "Synthetic dataset covering cognitive development.",
        "age_range": (6, 25),
        "participants": 35,
        "modalities": [
            "Functional MRI",
            "Electroencephalography",
            "Eye Tracking",
        ],
        "conditions": ["Healthy Control"],
        "tasks": [
            "Working Memory",
            "Visual Stimulation",
            "Language Processing",
        ],
        "organizations": [
            "University of Zurich",
            "University of Bern",
        ],
    },
    {
        "slug": "multimodal-pilot",
        "title": "Multimodal Research Pilot",
        "description": "Synthetic multimodal research dataset.",
        "age_range": (18, 65),
        "participants": 20,
        "modalities": [
            "Magnetic Resonance Imaging",
            "Electroencephalography",
            "Magnetoencephalography",
            "Motion Capture",
        ],
        "conditions": [
            "Healthy Control",
            "Depression",
        ],
        "tasks": [
            "Motor Task",
            "Working Memory",
            "Emotional Processing",
        ],
        "organizations": [
            "Swiss Neuroinformatics Institute",
            "ETH Zurich",
            "Lausanne University Hospital",
        ],
    },
]


# ---------------------------------------------------------------------
# Database connection
# ---------------------------------------------------------------------

def connect():
    database_url = os.environ.get("DATABASE_URL")

    if not database_url:
        url_file = os.environ.get("DATABASE_URL_FILE")

        if url_file:
            with open(url_file, encoding="utf-8") as f:
                database_url = f.read().strip()

    if not database_url:
        database_name = os.environ.get("DATABASE_NAME", "airbd")
        database_user = os.environ.get("DATABASE_USER", "metastore")
        database_host = os.environ.get("DATABASE_HOST", "metastore")
        database_port = os.environ.get("DATABASE_PORT", "5432")
        password_file = os.environ.get(
            "DATABASE_PASSWORD_FILE",
            "/run/secrets/db.pass",
        )

        if os.path.isfile(password_file):
            with open(password_file, encoding="utf-8") as f:
                password = f.read().strip()

            database_url = (
                f"postgresql://{quote(database_user, safe='')}:"
                f"{quote(password, safe='')}@"
                f"{database_host}:{database_port}/"
                f"{quote(database_name, safe='')}"
            )

    if not database_url:
        raise RuntimeError(
            "Set DATABASE_URL, DATABASE_URL_FILE, "
            "or DATABASE_PASSWORD_FILE."
        )

    return psycopg.connect(database_url)


# ---------------------------------------------------------------------
# Lookup entities
# ---------------------------------------------------------------------

def create_lookup_entities(cur, table: str, kind: str, names: list[str]):
    """
    Create lookup entities using deterministic IDs.

    Table names are internal constants, not user input.
    """
    entities = {}

    for name in names:
        entity_id = stable_id(kind, name)

        cur.execute(
            f"""
            INSERT INTO {table} (id, name)
            VALUES (%s, %s)
            ON CONFLICT (id) DO UPDATE SET
                name = EXCLUDED.name
            RETURNING id
            """,
            (entity_id, name),
        )

        entities[name] = cur.fetchone()[0]

    return entities


def create_datasets(cur):
    datasets = {}

    for dataset in DATASETS:
        dataset_id = stable_id("dataset", dataset["slug"])

        age_range = dataset.get("age_range")

        cur.execute(
            """
            INSERT INTO datasets (
                id,
                slug,
                title,
                description,
                age_range,
                participants
            )
            VALUES (
                %s, %s, %s, %s,
                int4range(%s, %s, '[]'),
                %s
            )
            ON CONFLICT (slug) DO UPDATE SET
                title = EXCLUDED.title,
                description = EXCLUDED.description,
                age_range = EXCLUDED.age_range,
                participants = EXCLUDED.participants,
                updated_at = NOW()
            RETURNING id
            """,
            (
                dataset_id,
                dataset["slug"],
                dataset["title"],
                dataset["description"],
                age_range[0] if age_range else None,
                age_range[1] if age_range else None,
                dataset["participants"],
            ),
        )

        datasets[dataset["slug"]] = cur.fetchone()[0]

    return datasets


# ---------------------------------------------------------------------
# Dataset relationships
# ---------------------------------------------------------------------

def create_dataset_relationships(
    cur,
    dataset_id,
    dataset,
    entities,
    table,
    column,
    key,
):
    for name in dataset[key]:
        entity_id = entities[name]

        cur.execute(
            f"""
            INSERT INTO {table} (
                id,
                dataset_id,
                {column}
            )
            VALUES (%s, %s, %s)
            ON CONFLICT (dataset_id, {column}) DO NOTHING
            """,
            (
                stable_id(
                    table,
                    f"{dataset['slug']}:{name}",
                ),
                dataset_id,
                entity_id,
            ),
        )


# ---------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------

def seed():
    with connect() as conn:
        with conn.cursor() as cur:

            modalities = create_lookup_entities(
                cur,
                "modalities",
                "modality",
                MODALITIES,
            )

            conditions = create_lookup_entities(
                cur,
                "conditions",
                "condition",
                CONDITIONS,
            )

            tasks = create_lookup_entities(
                cur,
                "tasks",
                "task",
                TASKS,
            )

            organizations = create_lookup_entities(
                cur,
                "organizations",
                "organization",
                ORGANIZATIONS,
            )

            datasets = create_datasets(cur)

            for dataset in DATASETS:
                dataset_id = datasets[dataset["slug"]]

                create_dataset_relationships(
                    cur,
                    dataset_id,
                    dataset,
                    modalities,
                    "dataset_modalities",
                    "modality_id",
                    "modalities",
                )

                create_dataset_relationships(
                    cur,
                    dataset_id,
                    dataset,
                    conditions,
                    "dataset_conditions",
                    "condition_id",
                    "conditions",
                )

                create_dataset_relationships(
                    cur,
                    dataset_id,
                    dataset,
                    tasks,
                    "dataset_tasks",
                    "task_id",
                    "tasks",
                )

                create_dataset_relationships(
                    cur,
                    dataset_id,
                    dataset,
                    organizations,
                    "dataset_organizations",
                    "organization_id",
                    "organizations",
                )

    print("AIR-BD successfully seeded.")
    print(f"Datasets: {len(DATASETS)}")
    print(f"Modalities: {len(MODALITIES)}")
    print(f"Conditions: {len(CONDITIONS)}")
    print(f"Tasks: {len(TASKS)}")
    print(f"Organizations: {len(ORGANIZATIONS)}")


def main():
    parser = argparse.ArgumentParser(
        description="Populate AIR-BD with synthetic seed data."
    )

    parser.parse_args()
    seed()


if __name__ == "__main__":
    main()

