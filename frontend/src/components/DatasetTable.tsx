"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { type DatasetRecord, type getDatasetsResponse } from "@/api/api.types";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type DataTableFeatures } from "@/components/data-table/data-table-features";
import { DataTable } from "@/components/data-table/data-table";

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, DatasetRecord>();

const columns = columnHelper.columns([
  columnHelper.accessor("title", {
    id: "dataset",
    header: "Dataset",
    cell: ({ row }) => (
      <div className="flex flex-col items-start">
        <Link
          to={`/datasets/${row.original.id}`}
          className={cn(
            buttonVariants({ variant: "link", size: "sm" }),
            "text-base",
          )}
        >
          {row.original.title}
        </Link>
        <div className="px-3 text-sm text-muted-foreground">
          {row.original.organizations}
        </div>
      </div>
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
    filterFn: "arrIncludes",
  }),
  columnHelper.accessor("conditions", {
    header: "Conditions",
  }),
  columnHelper.accessor("participants", {
    header: "Participants",
  }),
  columnHelper.accessor("age_range", {
    header: "Ages",
    cell: ({ row }) => {
      const ageRange = row.original.age_range;
      if (!ageRange) {
        return "N/A";
      }
      return `${ageRange.min}-${ageRange.max} years`;
    },
  }),
]);

export default function DatasetTable({
  datasets,
}: {
  datasets: getDatasetsResponse;
}) {
  return <DataTable columns={columns} data={datasets.results} />;
}
