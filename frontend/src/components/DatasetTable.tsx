"use client";

import { createColumnHelper, type SortingState } from "@tanstack/react-table";
import { type DatasetRecord, type getDatasetsResponse } from "@/api/api.types";
import { formatDate } from "@/utils/date.utils";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";

import { cn } from "cn";
import { type DataTableFeatures } from "@/components/data-table/data-table-features";
import DataTableColumnHeader from "@/components/data-table/data-table-column-header";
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
    header: ({ column }) => (
      <DataTableColumnHeader
        column={column}
        title="Modalities"
        elements={modalities}
      />
    ),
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

// TODO: hardcoded list of modalities and conditions for filtering. Ideally, this should be fetched from the API or a config file.
const modalities = [
  "EEG",
  "ECG",
  "EMG",
  "RESP",
  "Stereo-EEG",
  "MEG",
  "MRI",
  "Audio",
];
const conditions = [
  "Healthy",
  "Epilepsy",
  "Sleep",
  "Stroke",
  "Parkinson's Disease",
  "Missing",
];

export function DatasetFilter() {
  return (
    <FieldGroup className="w-full max-w-xs py-4">
      <FieldSet>
        <FieldLegend variant="label">MODALITIES</FieldLegend>
        <FieldGroup className="gap-3">
          {modalities.map((modality) => (
            <Field orientation="horizontal" key={modality}>
              <Checkbox id={`finder-pref-${modality}`} />
              <FieldLabel
                htmlFor={`finder-pref-${modality}`}
                className="font-normal"
                defaultChecked
              >
                {modality}
              </FieldLabel>
            </Field>
          ))}
        </FieldGroup>
      </FieldSet>
      <FieldSet>
        <FieldLegend variant="label">CONDITIONS</FieldLegend>
        <FieldGroup className="gap-3">
          {conditions.map((condition) => (
            <Field orientation="horizontal" key={condition}>
              <Checkbox id={`finder-pref-${condition}`} />
              <FieldLabel
                htmlFor={`finder-pref-${condition}`}
                className="font-normal"
                defaultChecked
              >
                {condition}
              </FieldLabel>
            </Field>
          ))}
        </FieldGroup>
      </FieldSet>
    </FieldGroup>
  );
}

export default function DatasetTable({
  datasets,
}: {
  datasets: getDatasetsResponse;
}) {
  return (
    <div className="grid grid-cols-4 gap-4 mb-4">
      <div className="col-span-1">
        <DatasetFilter />
      </div>
      <div className="col-span-3">
        <DataTable
          columns={columns}
          data={datasets.results}
          visibility={visibility}
          initialSorting={initialSorting}
        />
      </div>
    </div>
  );
}
