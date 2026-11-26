"use client";
import { useState, useEffect } from "react";
import { createColumnHelper } from "@tanstack/react-table";
import {
  type DatasetRecord,
  type getDatasetsResponse,
  type filterParams,
} from "@/api/api.types";
import { getDatasets } from "@/api/client";
import { Link } from "react-router";
import { type DataTableFeatures } from "@/components/data-table/data-table-features";
import { DataTable } from "@/components/data-table/data-table";
import { ageRangeLabel } from "@/components/datasets/utils";

// Use `accessor` for data columns and `display` for columns without one.
const columnHelper = createColumnHelper<DataTableFeatures, DatasetRecord>();

const columns = columnHelper.columns([
  columnHelper.accessor("title", {
    id: "dataset",
    header: "Dataset",
    cell: ({ row }) => (
      <div className="flex flex-col items-start">
        <Link to={`/datasets/${row.original.id}`} className="type-body">
          <span className="font-bold">{row.original.title}</span>
        </Link>
        <div className="text-muted-foreground type-caption">
          {row.original.organizations?.join(", ")}
        </div>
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
    <>
      <p>{datasets.results.length} datasets</p>
      <DataTable columns={columns} data={datasets.results} loading={loading} />
    </>
  );
}
