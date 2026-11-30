"use client";
import { useState, useEffect } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import {
  type DatasetRecord,
  type getDatasetsResponse,
  type ageRangeType,
  type filterParams,
} from "@/api/api.types";
import { getDatasets } from "@/api/client";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { type DataTableFeatures } from "@/components/data-table/data-table-features";
import { DataTable } from "@/components/data-table/data-table";

function ageRangeLabel(ageRange?: ageRangeType) {
  if (!ageRange || (!ageRange.min && !ageRange.max)) {
    return "N/A";
  }
  if (!ageRange.min) {
    return `Up to ${ageRange.max} years`;
  }
  if (!ageRange.max) {
    return `From ${ageRange.min} years`;
  }
  return `${ageRange.min}-${ageRange.max} years`;
}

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
          {row.original.organizations?.join(", ")}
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
    cell: ({ row }) => row.original.conditions?.join(", ") || "N/A",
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
  filter = {},
}: {
  filter: filterParams;
}) {
  const [datasets, setDatasets] = useState<getDatasetsResponse>({
    results: [],
  });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let ignore = false;

    const fetchDatasets = async () => {
      setLoading(true);
      const response = await getDatasets({ filter });
      if (ignore) return;
      setDatasets(response);
      setLoading(false);
    };

    fetchDatasets();

    return () => {
      ignore = true;
    };
  }, [filter]);

  return (
    <DataTable columns={columns} data={datasets.results} loading={loading} />
  );
}
