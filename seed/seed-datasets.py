#!/usr/bin/env python3

import argparse
import json
import os
import uuid
from pathlib import Path
from urllib.parse import quote

import psycopg


NAMESPACE = uuid.UUID(
    "d2c6b9c0-9f3e-4d81-a832-5d8b1e8c1234"
)


def stable_id(kind: str, key: str) -> uuid.UUID:
    """Generate a deterministic UUID for an entity."""
    return uuid.uuid5(NAMESPACE, f"{kind}:{key}")


# ---------------------------------------------------------------------
# Database connection
# ---------------------------------------------------------------------

def connect():
    database_url = os.environ.get("DATABASE_URL")

    if not database_url:
        url_file = os.environ.get("DATABASE_URL_FILE")

        if url_file:
            database_url = Path(url_file).read_text(
                encoding="utf-8"
            ).strip()

    if not database_url:
        database_name = os.environ.get(
            "DATABASE_NAME", "airbd"
        )
        database_user = os.environ.get(
            "DATABASE_USER", "metastore"
        )
        database_host = os.environ.get(
            "DATABASE_HOST", "metastore"
        )
        database_port = os.environ.get(
            "DATABASE_PORT", "5432"
        )
        password_file = os.environ.get(
            "DATABASE_PASSWORD_FILE",
            "/run/secrets/db.pass",
        )

        if os.path.isfile(password_file):
            password = Path(password_file).read_text(
                encoding="utf-8"
            ).strip()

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
# Catalog loading and validation
# ---------------------------------------------------------------------

def load_catalog(path: Path) -> list[dict]:
    with path.open(encoding="utf-8") as f:
        catalog = json.load(f)

    if not isinstance(catalog, dict):
        raise ValueError("Catalog root must be a JSON object.")

    records = catalog.get("records")

    if not isinstance(records, list):
        raise ValueError("'records' must be an array.")

    if not records:
        raise ValueError("Catalog contains no records.")

    slugs = set()

    for index, record in enumerate(records):
        prefix = f"records[{index}]"

        if not isinstance(record, dict):
            raise ValueError(f"{prefix} must be an object.")

        slug = record.get("slug")
        name = record.get("Name")

        if not isinstance(slug, str) or not slug.strip():
            raise ValueError(f"{prefix}.slug is required.")

        if not isinstance(name, str) or not name.strip():
            raise ValueError(f"{prefix}.Name is required.")

        if len(slug) > 255 or len(name) > 255:
            raise ValueError(
                f"{prefix}: slug and Name must be "
                "at most 255 characters."
            )

        if slug in slugs:
            raise ValueError(f"Duplicate dataset slug: {slug}")

        slugs.add(slug)

        description = record.get("Description")

        if description is not None and not isinstance(
            description, str
        ):
            raise ValueError(
                f"{prefix}.Description must be a string."
            )

        participants = record.get("Participants")

        if participants is not None:
            if (
                isinstance(participants, bool)
                or not isinstance(participants, int)
                or participants < 0
            ):
                raise ValueError(
                    f"{prefix}.Participants must be "
                    "a non-negative integer."
                )

        age_range = record.get("AgeRange")

        if age_range is not None:
            if not isinstance(age_range, dict):
                raise ValueError(
                    f"{prefix}.AgeRange must be an object."
                )

            minimum = age_range.get("Min")
            maximum = age_range.get("Max")

            for label, value in (
                ("Min", minimum),
                ("Max", maximum),
            ):
                if (
                    isinstance(value, bool)
                    or not isinstance(value, int)
                ):
                    raise ValueError(
                        f"{prefix}.AgeRange.{label} "
                        "must be an integer."
                    )

            if minimum > maximum:
                raise ValueError(
                    f"{prefix}.AgeRange.Min cannot exceed Max."
                )

        for field in (
            "Modalities",
            "Stimulation",
            "Conditions",
            "Tasks",
            "Custodians",
        ):
            values = record.get(field, [])

            if not isinstance(values, list):
                raise ValueError(
                    f"{prefix}.{field} must be an array."
                )

            for item in values:
                if (
                    not isinstance(item, str)
                    or not item.strip()
                ):
                    raise ValueError(
                        f"{prefix}.{field} entries require "
                        "a non-empty Description."
                    )

                if len(item) > 255:
                    raise ValueError(
                        f"{prefix}.{field} Description "
                        "exceeds 255 characters."
                    )

    return records


# ---------------------------------------------------------------------
# Lookup entities
# ---------------------------------------------------------------------

def create_lookup_entities(
    cur,
    table: str,
    kind: str,
    names: set[str],
) -> dict[str, uuid.UUID]:
    """
    Insert lookup entities and return their IDs.

    Table names are internal constants, never catalog input.
    """
    entities = {}

    for name in sorted(names):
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


def collect_entities(
    records: list[dict],
    field: str,
) -> set[str]:
    return {
        item
        for record in records
        for item in record.get(field)
    }


# ---------------------------------------------------------------------
# Dataset records
# ---------------------------------------------------------------------

def create_datasets(cur, records: list[dict]):
    datasets = {}

    for record in records:
        slug = record["slug"]
        dataset_id = stable_id("dataset", slug)

        age_range = record.get("AgeRange")

        minimum = age_range["Min"] if age_range else None
        maximum = age_range["Max"] if age_range else None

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
                %s,
                %s,
                %s,
                %s,
                int4range(%s::integer, %s::integer, '[]'),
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
                slug,
                record["Name"],
                record.get("Description"),
                minimum,
                maximum,
                record.get("Participants"),
            ),
        )

        datasets[slug] = cur.fetchone()[0]

    return datasets


# ---------------------------------------------------------------------
# Dataset relationships
# ---------------------------------------------------------------------

RELATIONSHIPS = {
    "Modalities": (
        "dataset_modalities",
        "modality_id",
        "modality",
    ),
    "Conditions": (
        "dataset_conditions",
        "condition_id",
        "condition",
    ),
    "Tasks": (
        "dataset_tasks",
        "task_id",
        "task",
    ),
    "Stimulation": (
        "dataset_stimulations",
        "stimulation_id",
        "stimulation",
    ),
    "Custodians": (
        "dataset_organizations",
        "organization_id",
        "organization",
    ),
}


def create_dataset_relationships(
    cur,
    dataset_id,
    record,
    entities,
    table,
    column,
    kind,
):
    for item in record.get(
        next(
            field
            for field, config in RELATIONSHIPS.items()
            if config == (table, column, kind)
        ),
        [],
    ):
        name = item["Description"]
        entity_id = entities[name]

        relationship_id = stable_id(
            table,
            f"{record['slug']}:{name}",
        )

        cur.execute(
            f"""
            INSERT INTO {table} (
                id,
                dataset_id,
                {column}
            )
            VALUES (%s, %s, %s)
            ON CONFLICT (dataset_id, {column})
            DO NOTHING
            """,
            (
                relationship_id,
                dataset_id,
                entity_id,
            ),
        )


# ---------------------------------------------------------------------
# Main import
# ---------------------------------------------------------------------

def seed(records: list[dict]):
    with connect() as conn:
        with conn.cursor() as cur:

            # Gather all global lookup entities.
            modalities = create_lookup_entities(
                cur,
                "modalities",
                "modality",
                collect_entities(records, "Modalities"),
            )

            stimulations = create_lookup_entities(
                cur,
                "stimulations",
                "stimulation",
                collect_entities(records, "Stimulation"),
            )

            conditions = create_lookup_entities(
                cur,
                "conditions",
                "condition",
                collect_entities(records, "Conditions"),
            )

            tasks = create_lookup_entities(
                cur,
                "tasks",
                "task",
                collect_entities(records, "Tasks"),
            )

            organizations = create_lookup_entities(
                cur,
                "organizations",
                "organization",
                collect_entities(records, "Custodians"),
            )

            datasets = create_datasets(cur, records)

            entity_maps = {
                "Modalities": modalities,
                "Stimulation": stimulations,
                "Conditions": conditions,
                "Tasks": tasks,
                "Custodians": organizations,
            }

            for record in records:
                dataset_id = datasets[record["slug"]]

                for field, (
                    table,
                    column,
                    kind,
                ) in RELATIONSHIPS.items():
                    for name in record.get(field, []):
                        entity_id = entity_maps[field][name]

                        relationship_id = stable_id(
                            table,
                            f"{record['slug']}:{name}",
                        )

                        cur.execute(
                            f"""
                            INSERT INTO {table} (
                                id,
                                dataset_id,
                                {column}
                            )
                            VALUES (%s, %s, %s)
                            ON CONFLICT (dataset_id, {column})
                            DO NOTHING
                            """,
                            (
                                relationship_id,
                                dataset_id,
                                entity_id,
                            ),
                        )

            conn.commit()

    print("Catalog validation and import successful.")
    print(f"Datasets: {len(records)}")
    print(f"Modalities: {len(modalities)}")
    print(f"Stimulations: {len(stimulations)}")
    print(f"Conditions: {len(conditions)}")
    print(f"Tasks: {len(tasks)}")
    print(f"Organizations: {len(organizations)}")


def main():
    parser = argparse.ArgumentParser(
        description="Import an AIR-BD JSON catalog."
    )

    parser.add_argument(
        "--catalog",
        type=Path,
        default=Path("catalog.json"),
        help="Path to catalog JSON (default: catalog.json).",
    )

    args = parser.parse_args()

    records = load_catalog(args.catalog)

    print(f"Loaded {len(records)} records from {args.catalog}")

    seed(records)


if __name__ == "__main__":
    main()

