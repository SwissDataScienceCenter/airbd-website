import type { Route } from "./+types/datasetInfo";
import { Link } from "react-router";
import { cn } from "cn";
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
          "text-lg mb-4",
        )}
      >
        All Datasets
      </Link>
      <h1 className="text-3xl font-bold mb-4">{datasetInfo.title}</h1>
      <p className="text-lg">
        <b>Description:</b>{" "}
        {datasetInfo.description || "No description available."}
      </p>
    </Container>
  );
}
