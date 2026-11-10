import { Link } from "react-router";
import type { DatasetRecord } from "../api/api.types";
import { formatDate } from "../utils/date";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

export default function DatasetList({
  datasets,
}: {
  datasets: DatasetRecord[];
}) {
  return datasets.length > 0 ? (
    <ul className="list-disc list-inside space-y-2">
      {datasets.map((dataset) => (
        <li key={dataset.id}>
          <Link
            to={`/datasets/${dataset.id}`}
            className={cn(
              buttonVariants({ variant: "link", size: "sm" }),
              "text-base",
            )}
          >
            {dataset.title}
          </Link>
          (updated: {formatDate(new Date(dataset.updated_at))})
        </li>
      ))}
    </ul>
  ) : (
    <p style={{ fontWeight: "lighter" }}>No dataset available ...</p>
  );
}
