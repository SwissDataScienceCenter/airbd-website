import { cn } from "@/lib/utils";
import Link from "@/components/Link";
import { ageRangeLabel } from "@/components/datasets/utils";
import type { DatasetRecord } from "@/api/api.types";

type DatasetInfoLineProps = {
  title: string;
  content: string | number;
};

export function datasetLines(
  datasetInfo: DatasetRecord,
  tableView?: boolean,
): DatasetInfoLineProps[] {
  const lines = [
    {
      title: "Modalities",
      content: datasetInfo.modalities?.join(", ") || "-",
    },
    {
      title: "Tasks",
      content: datasetInfo.tasks?.join(", ") || "-",
    },
    {
      title: "Conditions",
      content: datasetInfo.conditions?.join(", ") || "-",
    },
    {
      title: "Participants",
      content:
        datasetInfo.participants === undefined ? "-" : datasetInfo.participants,
    },
    {
      title: "Ages",
      content: ageRangeLabel(datasetInfo.age_range),
    },
  ];
  if (tableView) return lines.filter((e) => e.title != "Tasks");
  return lines;
}

export function DatasetInfoLine({ title, content }: DatasetInfoLineProps) {
  return (
    <>
      <p className="font-bold text-(--color-text-secondary)">{title}</p>
      <p className="col-span-3 max-md:pb-2">{content}</p>
    </>
  );
}

export default function DatasetCard({
  dataset,
  tableView,
}: {
  dataset: DatasetRecord;
  tableView?: boolean;
}) {
  return (
    <div
      className={cn(
        "mt-2 w-full rounded-2xl border-none bg-(--color-bg-surface) p-6 ring-0",
        tableView && "hover:bg-(--color-bg-hover)",
      )}
    >
      <div className="flex grid-cols-4 flex-col gap-2 md:grid md:gap-4">
        {tableView && (
          <>
            <Link
              to={`/datasets/${encodeURIComponent(dataset.id)}`}
              className="type-body font-bold"
            >
              {dataset.title}
            </Link>
            <p className="pb-2">{dataset.organizations?.join(", ")}</p>
          </>
        )}
        {datasetLines(dataset, tableView).map((e) => (
          <DatasetInfoLine key={e.title} {...e} />
        ))}
      </div>
    </div>
  );
}
