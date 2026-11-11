"use client";

import { createColumnHelper, type SortingState } from "@tanstack/react-table";
import { type DatasetRecord, type getDatasetsResponse } from "@/api/api.types";
import { formatDate } from "@/utils/date.utils";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { type DataTableFeatures } from "@/components/data-table/data-table-features";
import { DataTableColumnHeader } from "@/components/data-table/data-table-column-header";
import { DataTable } from "@/components/data-table/data-table";

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, DatasetRecord>();

const columns = columnHelper.columns([
  columnHelper.accessor("title", {
    id: "dataset",
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Dataset" />
    ),
    cell: ({ row }) => (
      <Link
        to={`/datasets/${row.original.id}`}
        className={cn(
          buttonVariants({ variant: "link", size: "sm" }),
          "text-base",
        )}
      >
        {row.original.title}
      </Link>
    ),
  }),
  columnHelper.accessor("organization", {
    header: "Organization",
  }),
  columnHelper.accessor("participants", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Participants" />
    ),
  }),
  columnHelper.accessor("modalities", {
    header: "Modalities",
    cell: ({ row }) => (
      <>
        {row.original.modalities?.map((modality, index) => (
          <Badge key={index} variant="outline" className="mr-1">
            {modality}
          </Badge>
        ))}
      </>
    ),
  }),
  columnHelper.accessor("conditions", {
    header: "Conditions",
  }),
  columnHelper.accessor("label_coverage", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Label Coverage" />
    ),
    cell: ({ row }) => `${row.original.label_coverage}%`,
  }),
  columnHelper.accessor("updated_at", {
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Updated At" />
    ),
    cell: ({ row }) => {
      try {
        const updatedAt = new Date(row.getValue("updated_at"));
        return formatDate(updatedAt);
      } catch {
        return "Invalid date";
      }
    },
  }),
]);

const visibility: Record<string, boolean> = {
  organization: false,
};

const initialSorting: SortingState = [
  {
    id: "updated_at",
    desc: true,
  },
];

export default function DatasetTable({
  datasets,
}: {
  datasets: getDatasetsResponse;
}) {
  return (
    <DataTable
      columns={columns}
      data={datasets.results}
      visibility={visibility}
      initialSorting={initialSorting}
    />
  );
}
