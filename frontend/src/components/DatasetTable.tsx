"use client";

import { createColumnHelper } from "@tanstack/react-table";
import { type DatasetRecord, type getDatasetsResponse } from "@/api/api.types";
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
    <div className="mb-4 grid grid-cols-4 gap-4">
      <div className="col-span-1">
        <DatasetFilter />
      </div>
      <div className="col-span-3">
        <DataTable columns={columns} data={datasets.results} />
      </div>
    </div>
  );
}
