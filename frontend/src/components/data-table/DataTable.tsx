"use client";

import { useState } from "react";
import type { Atom } from "@tanstack/react-store";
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
  globalFilterAtom?: Atom<string>;
  renderMobileRow?: (data: TData) => React.ReactNode;
  loading?: boolean;
}

export default function DataTable<TData extends RowData>({
  columns,
  data,
  initialSorting,
  visibility,
  globalFilterAtom,
  renderMobileRow,
  loading,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>(initialSorting ?? []);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] =
    useState<ColumnVisibilityState>(visibility ?? {});

  const table = useTable({
    features,
    data,
    columns,
    globalFilterFn: "includesString",
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    atoms: {
      globalFilter: globalFilterAtom,
    },
    state: {
      sorting,
      columnFilters,
      columnVisibility,
    },
    defaultColumn: {
      size: 100,
    },
  });
  const rows = table.getRowModel().rows;

  return (
    <div className="overflow-hidden">
      <p data-testid="dataset-filtering-result">
        {loading ? (
          "Loading datasets..."
        ) : rows.length === 0 ? (
          "No results. You should try to update or reset filters."
        ) : (
          <>
            Results:{" "}
            <b>{rows.length > 1 ? `${rows.length} datasets` : "1 dataset"}</b>
          </>
        )}
      </p>
      {rows.length > 0 && (
        <>
          {renderMobileRow && (
            <div className="md:hidden">
              <ul className="wrap-anywhere">
                {rows.map((row) => (
                  <li key={row.id}>{renderMobileRow(row.original)}</li>
                ))}
              </ul>
            </div>
          )}
          <div className={renderMobileRow ? "hidden md:block" : undefined}>
            <Table className="table-fixed border-separate border-spacing-y-2">
              <TableHeader className="max-md:hidden">
                {table.getHeaderGroups().map((headerGroup) => (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map((header) => {
                      return (
                        <TableHead
                          key={header.id}
                          style={{ width: header.getSize() }}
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
                {rows.map((row) => (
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
                ))}
              </TableBody>
            </Table>
          </div>
        </>
      )}
    </div>
  );
}
