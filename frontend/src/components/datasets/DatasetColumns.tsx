"use client";
import { createColumnHelper } from "@tanstack/react-table";
import type { DatasetRecord } from "@/api/api.types";
import Link from "@/components/Link";
import { type DataTableFeatures } from "@/components/data-table/data-table-features";
import { ageRangeLabel } from "@/components/datasets/utils";

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, DatasetRecord>();

export const columns = columnHelper.columns([
  columnHelper.accessor(
    (row) => `${row.title} ${row.organizations?.join(", ") ?? ""}`,
    {
      id: "dataset",
      header: "Dataset",
      cell: ({ row }) => (
        <div className="flex flex-col items-start gap-2">
          <Link
            to={`/datasets/${encodeURIComponent(row.original.id)}`}
            className="type-body font-bold"
          >
            {row.original.title}
          </Link>
          <div>{row.original.organizations?.join(", ")}</div>
        </div>
      ),
      size: 400,
    },
  ),
  columnHelper.accessor((row) => row.modalities?.join(", "), {
    id: "modalities",
    header: "Modalities",
  }),
  columnHelper.accessor((row) => row.conditions?.join(", "), {
    id: "conditions",
    header: "Conditions",
    size: 150,
  }),
  columnHelper.accessor("participants", {
    id: "participants",
    header: "Participants",
  }),
  columnHelper.accessor((row) => ageRangeLabel(row.age_range, true), {
    id: "age_range",
    header: "Ages",
  }),
]);
