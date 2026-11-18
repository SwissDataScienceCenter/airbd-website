import { type Column, type RowData } from "@tanstack/react-table";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowUp, ChevronsUpDown, Funnel } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { type DataTableFeatures } from "./data-table-features";

interface DataTableColumnHeaderProps<
  TData extends RowData,
  TValue,
> extends React.HTMLAttributes<HTMLDivElement> {
  column: Column<DataTableFeatures, TData, TValue>;
  title: string;
  elements?: string[];
}

export function DataTableColumnFilter<TData extends RowData, TValue>({
  column,
  elements,
}: DataTableColumnHeaderProps<TData, TValue>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon" />}>
        <Funnel size={16} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {elements?.map((el) => (
          <DropdownMenuCheckboxItem
            key={el}
            className="capitalize"
            checked={
              (column.getFilterValue() as string[] | undefined)?.includes(el) ??
              false
            }
            onCheckedChange={(value) =>
              column.setFilterValue((prev: string[] | undefined) => {
                if (value) {
                  return [...(prev ?? []), el];
                }
                return (prev ?? []).filter((v) => v !== el);
              })
            }
          >
            {el}
          </DropdownMenuCheckboxItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function DataTableColumnHeader<TData extends RowData, TValue>({
  column,
  title,
  elements,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  if (!column.getCanSort()) {
    return <div className={cn(className)}>{title}</div>;
  }

  return (
    <div className={cn("flex items-center gap-0.5", className)}>
      <span>{title}</span>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        {column.getIsSorted() === "desc" ? (
          <ArrowDown />
        ) : column.getIsSorted() === "asc" ? (
          <ArrowUp />
        ) : (
          <ChevronsUpDown />
        )}
      </Button>
      {elements && (
        <DataTableColumnFilter
          column={column}
          title={title}
          elements={elements}
        />
      )}
    </div>
  );
}
