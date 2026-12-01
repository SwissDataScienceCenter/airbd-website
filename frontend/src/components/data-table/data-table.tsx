"use client";

import { useState } from "react";
import {
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { features, type DataTableFeatures } from "./data-table-features";

interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<DataTableFeatures, TData>[];
  data: TData[];
  initialSorting?: SortingState;
  visibility?: ColumnVisibilityState;
  loading?: boolean;
  renderMobileRow?: (data: TData) => React.ReactNode;
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  initialSorting,
  visibility,
  loading,
  renderMobileRow,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>(initialSorting ?? []);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>(visibility ?? {});
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useTable({
    features,
    data,
    columns,
    globalFilterFn: "includesString",
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      globalFilter,
    },
  });
  const rows = table.getRowModel().rows;
  const isEmpty = rows.length === 0;

  return (
    <div className="overflow-hidden">
      {renderMobileRow && (
        <div className="sm:hidden">
          {loading || isEmpty ? (
            <p className="flex h-24 items-center">
              {loading ? "Loading datasets ..." : "No results."}
            </p>
          ) : (
            <ul className="wrap-anywhere">
              {rows.map((row) => (
                <li key={row.id}>{renderMobileRow(row.original)}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      <div className={renderMobileRow ? "hidden sm:block" : undefined}>
        <Table className="border-separate border-spacing-y-2">
          <TableHeader className="max-sm:hidden">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead
                      key={header.id}
                      className="type-body-sm font-normal text-(--color-text-secondary)"
                    >
                      {header.isPlaceholder ? null : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {loading || isEmpty ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 sm:text-center"
                >
                  {loading ? "Loading datasets ..." : "No results."}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                  className="border-none [&:hover>td]:bg-(--color-bg-hover) [&>td]:bg-(--color-bg-surface) [&>td:first-child]:rounded-l-2xl [&>td:last-child]:rounded-r-2xl"
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
