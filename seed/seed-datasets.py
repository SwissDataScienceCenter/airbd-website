#!/usr/bin/env python3.15


#!/usr/bin/env python3

import argparse
import os
import random
import uuid
from urllib.parse import quote

import psycopg
from faker import Faker
from psycopg.types.json import Jsonb


NAMESPACE = uuid.UUID("d2c6b9c0-9f3e-4d81-a832-5d8b1e8c1234")


def stable_id(kind: str, key: str) -> uuid.UUID:
    """Generate a deterministic UUID for an entity."""
    return uuid.uuid5(NAMESPACE, f"{kind}:{key}")


MODALITIES = [
    {
        "code": "MRI",
        "name": "Magnetic Resonance Imaging",
        "format": "NIfTI",
        "extension": ".nii.gz",
        "metadata": {
            "category": "imaging",
            "description": "Magnetic resonance imaging",
        },
    },
    {
        "code": "EEG",
        "name": "Electroencephalography",
        "format": "EDF",
        "extension": ".edf",
        "metadata": {
            "category": "neurophysiology",
            "description": "Electroencephalography recordings",
        },
    },
    {
        "code": "MEG",
        "name": "Magnetoencephalography",
        "format": "FIF",
        "extension": ".fif",
        "metadata": {
            "category": "neurophysiology",
            "description": "Magnetoencephalography recordings",
        },
    },
    {
        "code": "PET",
        "name": "Positron Emission Tomography",
        "format": "NIfTI",
        "extension": ".nii.gz",
        "metadata": {
            "category": "imaging",
            "description": "PET imaging",
        },
    },
    {
        "code": "CT",
        "name": "Computed Tomography",
        "format": "DICOM",
        "extension": ".dcm",
        "metadata": {
            "category": "imaging",
            "description": "Computed tomography imaging",
        },
    },
    {
        "code": "EHR",
        "name": "Electronic Health Records",
        "format": "JSON",
        "extension": ".json",
        "metadata": {
            "category": "clinical",
            "description": "Electronic health records",
        },
    },
]


ORGANISATIONS = [
    "Swiss Neuroinformatics Institute",
    "University Hospital Zurich",
    "Geneva Biomedical Research Center",
]


DATASETS = [
    {
        "slug": "healthy-brain-mri",
        "title": "Healthy Brain MRI",
        "description": "Synthetic dataset of healthy brain MRI scans.",
        "participants": 50,
    },
    {
        "slug": "epilepsy-eeg",
        "title": "Epilepsy EEG Study",
        "description": "Synthetic EEG recordings for epilepsy research.",
        "participants": 80,
    },
    {
        "slug": "neurodegeneration",
        "title": "Neurodegeneration Study",
        "description": "Synthetic multimodal neurodegeneration dataset.",
        "participants": 100,
    },
    {
        "slug": "cognitive-development",
        "title": "Cognitive Development Study",
        "description": "Synthetic dataset covering cognitive development.",
        "participants": 35,
    },
    {
        "slug": "multimodal-pilot",
        "title": "Multimodal Research Pilot",
        "description": "Synthetic multimodal research dataset.",
        "participants": 20,
    },
]

DEPARTMENTS = [
    "Neuroscience",
    "Neurology",
    "Neuroradiology",
    "Neuroimaging",
    "Clinical Research",
    "Biomedical Engineering",
    "Medical Imaging",
    "Cognitive Science",
    "Neuroinformatics",
    "Data Science",
    "Psychiatry",
    "Research Administration",
]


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
        database_password_file = os.environ.get("DATABASE_PASSWORD_FILE", "/run/secrets/db.pass")

        if database_password_file and os.path.isfile(database_password_file):
            with open(database_password_file, encoding="utf-8") as f:
                database_password = f.read().strip()

            database_url = (
                f"postgresql://{quote(database_user, safe='')}:"
                f"{quote(database_password, safe='')}@{database_host}:{database_port}/"
                f"{quote(database_name, safe='')}"
            )

    if not database_url:
        raise RuntimeError(
            "Set DATABASE_URL_FILE or DATABASE_PASSWORD_FILE."
        )

    return psycopg.connect(database_url)


def create_organisations(cur):
    organisations = []

    for index, name in enumerate(ORGANISATIONS):
        org_id = stable_id("organisation", name)

        email = f"contact{index + 1}@example.test"

        cur.execute(
            """
            INSERT INTO organisations (id, name, contact_email)
            VALUES (%s, %s, %s)
            ON CONFLICT (id) DO UPDATE SET
                name = EXCLUDED.name,
                contact_email = EXCLUDED.contact_email,
                updated_at = NOW()
            """,
            (org_id, name, email),
        )

        organisations.append(org_id)

    return organisations


def create_users(cur, fake, rng, organisations):
    users = []

    for index in range(10):
        user_id = stable_id("user", str(index))

        first_name = fake.first_name()
        last_name = fake.last_name()

        username = f"{first_name.lower()}.{last_name.lower()}{index}"
        email = f"{username}@example.test"
        display_name = f"{first_name} {last_name}"

        organisation_id = organisations[index % len(organisations)]

        role = "admin" if index == 0 else "user"

        metadata = {
            "department": rng.choice(DEPARTMENTS),
            "synthetic": True,
        }

        cur.execute(
            """
            INSERT INTO users (
                id, email, username, display_name,
                organisation_id, role, metadata
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (id) DO UPDATE SET
                email = EXCLUDED.email,
                username = EXCLUDED.username,
                display_name = EXCLUDED.display_name,
                organisation_id = EXCLUDED.organisation_id,
                role = EXCLUDED.role,
                metadata = EXCLUDED.metadata,
                updated_at = NOW()
            """,
            (
                user_id,
                email,
                username,
                display_name,
                organisation_id,
                role,
                Jsonb(metadata),
            ),
        )

        users.append(user_id)

    return users


def create_datasets(cur, fake, users):
    datasets = []

    for index, dataset in enumerate(DATASETS):
        dataset_id = stable_id("dataset", dataset["slug"])
        owner_id = users[index % len(users)]

        metadata = {
            "synthetic": True,
            "root_path": f"/data/datasets/{dataset['slug']}",
            "keywords": ["neuroscience", "research"],
            "custodian": fake.name(),
        }

        cur.execute(
            """
            INSERT INTO datasets (
                id, slug, title, description, owner_id, metadata
            )
            VALUES (%s, %s, %s, %s, %s, %s)
            ON CONFLICT (id) DO UPDATE SET
                slug = EXCLUDED.slug,
                title = EXCLUDED.title,
                description = EXCLUDED.description,
                owner_id = EXCLUDED.owner_id,
                metadata = EXCLUDED.metadata,
                updated_at = NOW()
            """,
            (
                dataset_id,
                dataset["slug"],
                dataset["title"],
                dataset["description"],
                owner_id,
                Jsonb(metadata),
            ),
        )

        datasets.append((dataset_id, dataset))

    return datasets


def create_modalities(cur):
    modalities = {}

    for modality in MODALITIES:
        modality_id = stable_id("modality", modality["code"])

        cur.execute(
            """
            INSERT INTO modalities (id, code, name, metadata)
            VALUES (%s, %s, %s, %s)
            ON CONFLICT (code) DO UPDATE SET
                name = EXCLUDED.name,
                metadata = EXCLUDED.metadata
            RETURNING id
            """,
            (
                modality_id,
                modality["code"],
                modality["name"],
                Jsonb(modality["metadata"]),
            ),
        )

        modalities[modality["code"]] = (
            cur.fetchone()[0],
            modality,
        )

    return modalities


def modality_metadata(fake, rng, dataset_slug, label, modality):
    code = modality["code"]

    filename = f"recording{modality['extension']}"

    metadata = {
        "synthetic": True,
        "files": [
            {
                "path": (
                    f"datasets/{dataset_slug}/"
                    f"participants/{label}/{code.lower()}/{filename}"
                ),
                "format": modality["format"],
                "size_bytes": rng.randint(
                    1_000_000, 500_000_000
                ),
            }
        ],
    }

    if code in ("MRI", "CT", "PET"):
        metadata["scanner"] = {
            "manufacturer": rng.choice(
                ["Siemens", "GE Healthcare", "Philips"]
            ),
            "model": rng.choice(
                ["Prisma", "Discovery", "Ingenia"]
            ),
            "field_strength": "3T" if code == "MRI" else None,
        }

    elif code == "EEG":
        metadata["acquisition"] = {
            "sampling_frequency_hz": rng.choice(
                [250, 500, 1000]
            ),
            "channels": rng.choice([19, 32, 64, 128]),
            "duration_seconds": rng.randint(60, 3600),
        }

    elif code == "MEG":
        metadata["acquisition"] = {
            "sampling_frequency_hz": rng.choice(
                [600, 1000, 1200]
            ),
            "channels": rng.choice([102, 204, 306]),
        }

    elif code == "EHR":
        metadata["record_type"] = "synthetic_clinical_record"

    return metadata


def create_participants(
    cur, fake, rng, dataset_id, dataset, modalities
):
    participant_count = dataset["participants"]

    available_modalities = list(modalities.values())

    for index in range(participant_count):
        label = f"sub-{index + 1:03d}"
        participant_id = stable_id(
            "participant",
            f"{dataset['slug']}:{label}",
        )

        age_min = rng.randint(18, 85)
        age_max = min(90, age_min + rng.randint(0, 10))

        gender = rng.choices(
            ["female", "male", "other", None],
            weights=[0.49, 0.48, 0.02, 0.01],
            k=1,
        )[0]

        participant_metadata = {
            "synthetic": True,
            "diagnostic_group": rng.choice(
                ["control", "patient", "unknown"]
            ),
            "site": rng.choice(
                ["Zurich", "Geneva", "Lausanne", "Basel", "Bern"]
            ),
        }

        cur.execute(
            """
            INSERT INTO participants (
                id, dataset_id, label,
                age_min, age_max, gender, metadata
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (id) DO UPDATE SET
                age_min = EXCLUDED.age_min,
                age_max = EXCLUDED.age_max,
                gender = EXCLUDED.gender,
                metadata = EXCLUDED.metadata,
                updated_at = NOW()
            """,
            (
                participant_id,
                dataset_id,
                label,
                age_min,
                age_max,
                gender,
                Jsonb(participant_metadata),
            ),
        )

        # Select one to three modalities per participant.
        selected = rng.sample(
            available_modalities,
            rng.randint(1, 3),
        )

        for modality_id, modality in selected:
            metadata = modality_metadata(
                fake,
                rng,
                dataset["slug"],
                label,
                modality,
            )

            modality_record_id = stable_id(
                "participant_modality",
                f"{dataset['slug']}:{label}:{modality['code']}",
            )

            cur.execute(
                """
                INSERT INTO dataset_participant_modalities (
                    id, dataset_id, participant_id,
                    modality_id, metadata
                )
                VALUES (%s, %s, %s, %s, %s)
                ON CONFLICT (participant_id, modality_id)
                DO UPDATE SET
                    metadata = EXCLUDED.metadata,
                    updated_at = NOW()
                """,
                (
                    modality_record_id,
                    dataset_id,
                    participant_id,
                    modality_id,
                    Jsonb(metadata),
                ),
            )


def main():
    parser = argparse.ArgumentParser(
        description="Populate AIR-BD with synthetic data."
    )
    parser.add_argument(
        "--seed",
        type=int,
        default=42,
        help="Random seed for reproducible data (default: 42).",
    )
    parser.add_argument(
        "--locale",
        type=str,
        default="fr_CH",
        help="Locale (default: fr_CH)",
    )

    args = parser.parse_args()

    fake = Faker(args.locale)
    fake.seed_instance(args.seed)

    rng = random.Random(args.seed)

    with connect() as conn:
        with conn.cursor() as cur:
            organisations = create_organisations(cur)

            users = create_users(
                cur, fake, rng, organisations
            )

            datasets = create_datasets(
                cur, fake, users
            )

            modalities = create_modalities(cur)

            for dataset_id, dataset in datasets:
                create_participants(
                    cur,
                    fake,
                    rng,
                    dataset_id,
                    dataset,
                    modalities,
                )

    print("Synthetic data successfully populated.")
    print(f"Organisations: {len(ORGANISATIONS)}")
    print("Users: 10")
    print(f"Datasets: {len(DATASETS)}")
    print(f"Global modalities: {len(MODALITIES)}")
    print(
        f"Participants: {sum(d['participants'] for d in DATASETS)}"
    )


if __name__ == "__main__":
    main()
