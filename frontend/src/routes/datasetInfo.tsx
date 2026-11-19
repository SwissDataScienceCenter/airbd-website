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

export async function clientLoader({ params }: Route.LoaderArgs) {
  const datasetInfo = await getDataset(params.datasetSlug);
  if (!datasetInfo) {
    throw new Response("Not Found", { status: 404 });
  }
  return { datasetInfo };
}

export default function DatasetInfo({ loaderData }: Route.ComponentProps) {
  const { datasetInfo } = loaderData;
  return (
    <Container className="flex flex-col items-start gap-4">
      <Link
        to="/datasets"
        className={cn(
          buttonVariants({ variant: "link" }),
          "h-10 px-4 type-button",
        )}
      >
        <ArrowLeft size={16} />
        All Datasets
      </Link>
      <h1>{datasetInfo.title}</h1>
      <p>
        <b>Description:</b>{" "}
        {datasetInfo.description || "No description available."}
      </p>
    </Container>
  );
}
