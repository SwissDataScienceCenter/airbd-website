"use client";
import { createColumnHelper } from "@tanstack/react-table";
import type { DatasetRecord, getDatasetsResponse } from "@/api/api.types";
import { Link } from "react-router";
import { type DataTableFeatures } from "@/components/data-table/data-table-features";
import { DataTable } from "@/components/data-table/data-table";
import { ageRangeLabel } from "@/components/datasets/utils";
import DatasetCard from "@/components/datasets/DatasetCard";

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, DatasetRecord>();

const columns = columnHelper.columns([
  columnHelper.accessor("title", {
    id: "dataset",
    header: "Dataset",
    cell: ({ row }) => (
      <div className="flex flex-col items-start gap-2">
        <Link
          to={`/datasets/${row.original.id}`}
          className="type-body font-bold"
        >
          {row.original.title}
        </Link>
        <div>{row.original.organizations?.join(", ")}</div>
      </div>
    ),
  }),
  columnHelper.accessor("modalities", {
    header: "Modalities",
    cell: ({ row }) => row.original.modalities?.join(", "),
    filterFn: "arrIncludes",
  }),
  columnHelper.accessor("conditions", {
    header: "Conditions",
    cell: ({ row }) => row.original.conditions?.join(", "),
  }),
  columnHelper.accessor("participants", {
    header: "Participants",
  }),
  columnHelper.accessor("age_range", {
    header: "Ages",
    cell: ({ row }) => {
      return ageRangeLabel(row.original.age_range);
    },
  }),
]);

export default function DatasetTable({
  datasets,
  loading,
}: {
  datasets: getDatasetsResponse;
  loading: boolean;
}) {
  return (
    <DataTable
      columns={columns}
      data={datasets.results}
      loading={loading}
      renderMobileRow={(dataset) => <DatasetCard dataset={dataset} tableView />}
    />
  );
}
