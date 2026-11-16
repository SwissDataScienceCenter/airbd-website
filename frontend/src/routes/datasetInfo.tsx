import type { Route } from "./+types/datasetInfo";
import { Link } from "react-router";
import { cn } from "@/lib/utils";
import { ArrowLeft } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getDataset } from "@/api/client";
import { Container } from "@/components/Container";

export function meta(_args: Route.MetaArgs) {
  return [
    { title: "Dataset Info" },
    {
      name: "description",
      content: "Information about a specific dataset",
    },
  ];
}

export async function loader({ params }: Route.LoaderArgs) {
  const datasetInfo = await getDataset(params.datasetSlug);
  if (!datasetInfo) {
    throw new Response("Not Found", { status: 404 });
  }
  return { datasetInfo };
}

export default function DatasetInfo({ loaderData }: Route.ComponentProps) {
  const { datasetInfo } = loaderData;
  return (
    <Container>
      <Link
        to="/datasets"
        className={cn(
          buttonVariants({ variant: "link", size: "sm" }),
          "mb-4 uppercase [font:var(--type-label)]",
        )}
      >
        <ArrowLeft size={16} />
        All Datasets
      </Link>
      <h1 className="mb-4 text-(--color-text-heading) [font:var(--type-display)]">
        {datasetInfo.title}
      </h1>
      <p className="mb-4 [font:var(--type-body)]">
        <b>Description:</b>{" "}
        {datasetInfo.description || "No description available."}
      </p>
    </Container>
  );
}
